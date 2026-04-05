import { Subject } from 'rxjs';
import { PostConnectDecorator } from '../src/postConnectDecorator';

function createMockTab(profileOptions: Record<string, any> = {}, profileType = 'ssh') {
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
      type: profileType,
      options: {
        postConnectActions: {
          workingDirectory: '',
          postConnectScript: '',
          cdMethod: 'send' as const,
          waitForPrompt: false,
          promptTimeout: 5000,
          ...profileOptions,
        },
      },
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
  let decorator: PostConnectDecorator;

  beforeEach(() => {
    decorator = new PostConnectDecorator();
  });

  it('should skip when no postConnectActions configured', async () => {
    const { tab } = createMockTab({
      workingDirectory: '',
      postConnectScript: '',
    });

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).not.toHaveBeenCalled();
  });

  it('should send cd command with "send" method', async () => {
    const { tab } = createMockTab({
      workingDirectory: '/var/www',
      cdMethod: 'send',
      waitForPrompt: false,
    });

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www\n');
  });

  it('should send cd && exec $SHELL with "command" method for SSH', async () => {
    const { tab } = createMockTab(
      {
        workingDirectory: '/var/www',
        cdMethod: 'command',
        waitForPrompt: false,
      },
      'ssh',
    );

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www && exec $SHELL\n');
  });

  it('should fall back to "send" for "command" method on local shell', async () => {
    const { tab } = createMockTab(
      {
        workingDirectory: '/var/www',
        cdMethod: 'command',
        waitForPrompt: false,
      },
      'local',
    );

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /var/www\n');
  });

  it('should execute post-connect script lines after cd', async () => {
    const { tab } = createMockTab({
      workingDirectory: '/app',
      postConnectScript: 'source .env\nnvm use 18',
      waitForPrompt: false,
    });

    decorator.attach(tab as any);
    await delay(200);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls[0]).toBe('cd /app\n');
    expect(calls).toContain('source .env\n');
    expect(calls).toContain('nvm use 18\n');
  });

  it('should execute script without cd when workingDirectory is empty', async () => {
    const { tab } = createMockTab({
      workingDirectory: '',
      postConnectScript: 'echo hello',
      waitForPrompt: false,
    });

    decorator.attach(tab as any);
    await delay(100);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls).not.toContain(expect.stringContaining('cd'));
    expect(calls).toContain('echo hello\n');
  });

  it('should wait for prompt before executing', async () => {
    const { tab, sessionOutput$ } = createMockTab({
      workingDirectory: '/app',
      waitForPrompt: true,
      promptTimeout: 5000,
    });

    decorator.attach(tab as any);
    await flushPromises();

    expect(tab.sendInput).not.toHaveBeenCalled();

    sessionOutput$.next('user@host:~$ ');
    await flushPromises();

    expect(tab.sendInput).toHaveBeenCalledWith('cd /app\n');
  });

  it('should execute after timeout when no prompt detected', async () => {
    const { tab } = createMockTab({
      workingDirectory: '/app',
      waitForPrompt: true,
      promptTimeout: 100,
    });

    decorator.attach(tab as any);
    await delay(200);

    expect(tab.sendInput).toHaveBeenCalledWith('cd /app\n');
  });

  it('should re-run actions on reconnect', async () => {
    const { tab, sessionChanged$ } = createMockTab({
      workingDirectory: '/app',
      waitForPrompt: false,
    });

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
    const { tab } = createMockTab({
      postConnectScript: 'echo a\n\necho b\n',
      waitForPrompt: false,
    });

    decorator.attach(tab as any);
    await delay(200);

    const calls = tab.sendInput.mock.calls.map((c: any[]) => c[0]);
    expect(calls).toContain('echo a\n');
    expect(calls).toContain('echo b\n');
    expect(calls).not.toContain('\n');
  });

  it('should clean up on detach', () => {
    const { tab } = createMockTab({
      workingDirectory: '/app',
      waitForPrompt: false,
    });

    decorator.attach(tab as any);
    expect(() => decorator.detach(tab as any)).not.toThrow();
  });
});
