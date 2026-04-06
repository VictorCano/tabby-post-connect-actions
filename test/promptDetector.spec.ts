import { Subject } from 'rxjs';
import { waitForPrompt } from '../src/promptDetector';

describe('waitForPrompt', () => {
  let output$: Subject<string>;

  beforeEach(() => {
    output$ = new Subject<string>();
  });

  afterEach(() => {
    output$.complete();
  });

  it('should resolve immediately when waitForPrompt is false', async () => {
    const result = await waitForPrompt(output$, { waitForPrompt: false, promptTimeout: 5000 });
    expect(result).toBe('skipped');
  });

  it('should resolve when $ prompt is detected', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('user@host:~$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should resolve when # prompt is detected', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('root@host:~# ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should resolve when > prompt is detected', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('PS C:\\Users> ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should resolve when % prompt is detected', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('user@host ~ % ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should resolve on timeout when no prompt appears', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 100 });
    const result = await promise;
    expect(result).toBe('timeout');
  });

  it('should not resolve on output without prompt characters', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 200 });
    output$.next('Loading system...');
    output$.next('Starting services...');
    const result = await promise;
    expect(result).toBe('timeout');
  });

  it('should handle binary-like output without crashing', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 200 });
    output$.next('\x00\x01\x02\x03');
    output$.next('user@host:~$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should detect prompt in partial output chunks', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('Last login: Mon Apr 5\n');
    output$.next('user@host:~$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should detect prompt through ANSI escape codes', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('\x1b[32muser@host\x1b[0m:\x1b[34m~\x1b[0m$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should detect prompt with OSC escape sequences', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('\x1b]0;user@host:~\x07user@host:~$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });

  it('should detect prompt accumulated across multiple chunks with ANSI', async () => {
    const promise = waitForPrompt(output$, { waitForPrompt: true, promptTimeout: 5000 });
    output$.next('\x1b[32muser@host\x1b[0m');
    output$.next(':\x1b[34m~\x1b[0m$ ');
    const result = await promise;
    expect(result).toBe('detected');
  });
});
