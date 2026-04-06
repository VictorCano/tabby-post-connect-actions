import { Subject } from 'rxjs';
import { PostConnectDecorator } from '../src/postConnectDecorator';

function createMockConfig(profileId: string, profileOptions: Record<string, any> = {}) {
  return {
    store: {
      postConnectActions: {
        profiles: {
          [profileId]: {
            workingDirectory: '',
            postConnectScript: '',
            cdMethod: 'send' as const,
            waitForPrompt: false,
            promptTimeout: 5000,
            ...profileOptions,
          },
        },
      },
    },
  };
}

function createMockTab(profileId = 'test-profile', profileType = 'ssh') {
  const sessionOutput$ = new Subject<string>();
  const session = {
    output$: sessionOutput$,
  };
  const sessionChanged$ = new Subject<any>();
  const sendInput = jest.fn();

  const tab = {
    session,
    sessionChanged$,
    sendInput,
    profile: {
      id: profileId,
      type: profileType,
    },
  };

  return { tab, session, sessionChanged$, sessionOutput$, sendInput };
}

function flushPromises(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('PostConnectDecorator', () => {
  it('should skip when no config for profile', async () => {
    const config = { store: { postConnectActions: { profiles: {} } } };
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).not.toHaveBeenCalled();
  });

  it('should skip when workingDirectory and postConnectScript are empty', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '',
      postConnectScript: '',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).not.toHaveBeenCalled();
  });

  it('should send cd command with "send" method', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/var/www',
      cdMethod: 'send',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www\n');
  });

  it('should send cd && exec $SHELL with "command" method for SSH', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/var/www',
      cdMethod: 'command',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab('test-profile', 'ssh');

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www && exec $SHELL\n');
  });

  it('should fall back to "send" for "command" method on local shell', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/var/www',
      cdMethod: 'command',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab('test-profile', 'local');

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www\n');
  });

  it('should execute post-connect script lines after cd', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/app',
      postConnectScript: 'source .env\nnvm use 18',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await delay(200);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls[0]).toBe('cd /app\n');
    expect(calls).toContain('source .env\n');
    expect(calls).toContain('nvm use 18\n');
  });

  it('should execute script without cd when workingDirectory is empty', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '',
      postConnectScript: 'echo hello',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await delay(100);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls).not.toContain(expect.stringContaining('cd'));
    expect(calls).toContain('echo hello\n');
  });

  it('should wait for prompt before executing', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/app',
      waitForPrompt: true,
      promptTimeout: 5000,
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab, sessionOutput$ } = createMockTab();

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).not.toHaveBeenCalled();

    sessionOutput$.next('user@host:~$ ');
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /app\n');
  });

  it('should execute after timeout when no prompt detected', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/app',
      waitForPrompt: true,
      promptTimeout: 100,
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await delay(200);

    expect(tab.sendInput).toHaveBeenCalledWith('cd /app\n');
  });

  it('should re-run actions on reconnect', async () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/app',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab, sessionChanged$ } = createMockTab();

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledTimes(1);

    const newOutput$ = new Subject<string>();
    const newSession = { output$: newOutput$ };
    tab.session = newSession;
    sessionChanged$.next(newSession);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledTimes(2);
  });

  it('should skip empty lines in post-connect script', async () => {
    const config = createMockConfig('test-profile', {
      postConnectScript: 'echo a\n\necho b\n',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    await delay(200);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls).toContain('echo a\n');
    expect(calls).toContain('echo b\n');
    expect(calls).not.toContain('\n');
  });

  it('should clean up on detach', () => {
    const config = createMockConfig('test-profile', {
      workingDirectory: '/app',
    });
    const decorator = new PostConnectDecorator(config as any);
    const { tab } = createMockTab();

    decorator.attach(tab as any);
    expect(() => decorator.detach(tab as any)).not.toThrow();
  });
});
