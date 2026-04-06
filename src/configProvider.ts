import { ConfigProvider } from 'tabby-core';

export interface PostConnectActionsProfileConfig {
  workingDirectory: string;
  postConnectScript: string;
  cdMethod: 'send' | 'command';
  waitForPrompt: boolean;
  promptTimeout: number;
}

export interface PostConnectActionsConfig {
  profiles: Record<string, PostConnectActionsProfileConfig>;
}

export const DEFAULT_PROFILE_CONFIG: PostConnectActionsProfileConfig = {
  workingDirectory: '',
  postConnectScript: '',
  cdMethod: 'send' as const,
  waitForPrompt: true,
  promptTimeout: 5000,
};

export class PostConnectActionsConfigProvider extends ConfigProvider {
  defaults = {
    postConnectActions: {
      profiles: {},
    },
  };
}
