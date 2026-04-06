import { PostConnectActionsConfigProvider, DEFAULT_PROFILE_CONFIG } from '../src/configProvider';

describe('PostConnectActionsConfigProvider', () => {
  let provider: PostConnectActionsConfigProvider;

  beforeEach(() => {
    provider = new PostConnectActionsConfigProvider();
  });

  it('should define defaults under postConnectActions namespace', () => {
    expect(provider.defaults).toBeDefined();
    expect(provider.defaults.postConnectActions).toBeDefined();
  });

  it('should default profiles to empty object', () => {
    expect(provider.defaults.postConnectActions.profiles).toEqual({});
  });
});

describe('DEFAULT_PROFILE_CONFIG', () => {
  it('should default workingDirectory to empty string', () => {
    expect(DEFAULT_PROFILE_CONFIG.workingDirectory).toBe('');
  });

  it('should default postConnectScript to empty string', () => {
    expect(DEFAULT_PROFILE_CONFIG.postConnectScript).toBe('');
  });

  it('should default cdMethod to "send"', () => {
    expect(DEFAULT_PROFILE_CONFIG.cdMethod).toBe('send');
  });

  it('should default waitForPrompt to true', () => {
    expect(DEFAULT_PROFILE_CONFIG.waitForPrompt).toBe(true);
  });

  it('should default promptTimeout to 5000', () => {
    expect(DEFAULT_PROFILE_CONFIG.promptTimeout).toBe(5000);
  });
});
