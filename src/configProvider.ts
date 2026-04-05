import { ConfigProvider } from 'tabby-core';

export interface PostConnectActionsConfig {
  workingDirectory: string;
  postConnectScript: string;
  cdMethod: 'send' | 'command';
  waitForPrompt: boolean;
  promptTimeout: number;
}

export class PostConnectActionsConfigProvider extends ConfigProvider {
  defaults = {
    postConnectActions: {
      workingDirectory: '',
      postConnectScript: '',
      cdMethod: 'send' as const,
      waitForPrompt: true,
      promptTimeout: 5000,
    },
  };
}
