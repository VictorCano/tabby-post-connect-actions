import { Observable, Subscription } from 'rxjs';

export type PromptResult = 'detected' | 'timeout' | 'skipped';

export interface PromptDetectorOptions {
  waitForPrompt: boolean;
  promptTimeout: number;
}

const PROMPT_PATTERN = /[$#>%]\s*$/;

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

    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        subscription?.unsubscribe();
        resolve('timeout');
      }
    }, options.promptTimeout);

    subscription = output$.subscribe((data) => {
      if (!resolved && PROMPT_PATTERN.test(data)) {
        resolved = true;
        clearTimeout(timer);
        subscription?.unsubscribe();
        resolve('detected');
      }
    });
  });
}
