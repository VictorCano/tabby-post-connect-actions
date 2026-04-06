import { Observable, Subscription } from 'rxjs';

export type PromptResult = 'detected' | 'timeout' | 'skipped';

export interface PromptDetectorOptions {
  waitForPrompt: boolean;
  promptTimeout: number;
}

// eslint-disable-next-line no-control-regex
const ANSI_REGEX =
  /\x1b\[[0-9;]*[a-zA-Z]|\x1b\].*?(?:\x07|\x1b\\)|\x1b[()][0-9A-B]|\x1b[>=<]|\x07/g;

const PROMPT_PATTERN = /[$#>%]\s*$/;

function stripAnsi(str: string): string {
  return str.replace(ANSI_REGEX, '');
}

export function waitForPrompt(
  output$: Observable<string>,
  options: PromptDetectorOptions,
): Promise<PromptResult> {
  if (!options.waitForPrompt) {
    return Promise.resolve('skipped');
  }

  return new Promise<PromptResult>((resolve) => {
    let resolved = false;
    let subscription: Subscription | null = null;
    let buffer = '';

    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        subscription?.unsubscribe();
        resolve('timeout');
      }
    }, options.promptTimeout);

    subscription = output$.subscribe((data) => {
      if (resolved) return;

      buffer += data;
      // Keep only last 512 chars to avoid memory buildup
      if (buffer.length > 512) {
        buffer = buffer.slice(-512);
      }

      const clean = stripAnsi(buffer);
      if (PROMPT_PATTERN.test(clean)) {
        resolved = true;
        clearTimeout(timer);
        subscription?.unsubscribe();
        resolve('detected');
      }
    });
  });
}
