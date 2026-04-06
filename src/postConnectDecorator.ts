import { Injectable, Inject } from '@angular/core';
import { ConfigService } from 'tabby-core';
import { TerminalDecorator, BaseTerminalTabComponent, BaseSession } from 'tabby-terminal';
import { PostConnectActionsProfileConfig, DEFAULT_PROFILE_CONFIG } from './configProvider';
import { waitForPrompt } from './promptDetector';

type AnyTab = BaseTerminalTabComponent & { [key: string]: any };

function getPostConnectActions(
  tab: AnyTab,
  config: ConfigService,
): PostConnectActionsProfileConfig | null {
  const profileId = tab.profile?.id;
  if (!profileId) {
    return null;
  }
  const profiles = config.store?.postConnectActions?.profiles;
  if (!profiles || !profiles[profileId]) {
    return null;
  }
  return { ...DEFAULT_PROFILE_CONFIG, ...profiles[profileId] };
}

function isSSH(tab: AnyTab): boolean {
  return tab.profile?.type === 'ssh';
}

function sendLines(tab: AnyTab, lines: string[]): Promise<void> {
  return new Promise<void>((resolve) => {
    let index = 0;
    const sendNext = () => {
      if (index >= lines.length) {
        resolve();
        return;
      }
      tab.sendInput(lines[index] + '\n');
      index++;
      setTimeout(sendNext, 50);
    };
    sendNext();
  });
}

@Injectable()
export class PostConnectDecorator extends TerminalDecorator {
  constructor(@Inject(ConfigService) private config: ConfigService) {
    super();
  }

  attach(tab: AnyTab): void {
    if (tab.session) {
      this.onSession(tab, tab.session);
    }

    this.subscribeUntilDetached(
      tab,
      tab.sessionChanged$.subscribe((session: any) => {
        if (session) {
          this.onSession(tab, session);
        }
      }),
    );
  }

  private async onSession(tab: AnyTab, session: BaseSession): Promise<void> {
    const config = getPostConnectActions(tab, this.config);
    if (!config) {
      return;
    }

    const hasWorkingDir = config.workingDirectory.trim().length > 0;
    const hasScript = config.postConnectScript.trim().length > 0;

    if (!hasWorkingDir && !hasScript) {
      return;
    }

    await waitForPrompt(session.output$, {
      waitForPrompt: config.waitForPrompt,
      promptTimeout: config.promptTimeout,
    });

    if (hasWorkingDir) {
      const dir = config.workingDirectory.trim();
      if (config.cdMethod === 'command' && isSSH(tab)) {
        tab.sendInput(`cd ${dir} && exec $SHELL\n`);
      } else {
        tab.sendInput(`cd ${dir}\n`);
      }
    }

    if (hasScript) {
      const lines = config.postConnectScript
        .split('\n')
        .filter((line: string) => line.trim().length > 0);
      await sendLines(tab, lines);
    }
  }

  detach(tab: AnyTab): void {
    super.detach(tab);
  }
}
