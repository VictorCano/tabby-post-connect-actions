import { PostConnectActionsConfigProvider } from '../src/configProvider';

describe('PostConnectActionsConfigProvider', () => {
  let provider: PostConnectActionsConfigProvider;

  beforeEach(() => {
    provider = new PostConnectActionsConfigProvider();
  });

  it('should define defaults under postConnectActions namespace', () => {
    expect(provider.defaults).toBeDefined();
    expect(provider.defaults.postConnectActions).toBeDefined();
  });

  it('should default workingDirectory to empty string', () => {
    expect(provider.defaults.postConnectActions.workingDirectory).toBe('');
  });

  it('should default postConnectScript to empty string', () => {
    expect(provider.defaults.postConnectActions.postConnectScript).toBe('');
  });

  it('should default cdMethod to "send"', () => {
    expect(provider.defaults.postConnectActions.cdMethod).toBe('send');
  });

  it('should default waitForPrompt to true', () => {
    expect(provider.defaults.postConnectActions.waitForPrompt).toBe(true);
  });

  it('should default promptTimeout to 5000', () => {
    expect(provider.defaults.postConnectActions.promptTimeout).toBe(5000);
  });
});
