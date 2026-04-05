import { Subject } from 'rxjs';

export class TerminalDecorator {
  protected subscriptions: any[] = [];

  subscribeUntilDetached(_tab: any, subscription: any): void {
    this.subscriptions.push(subscription);
  }

  detach(_tab: any): void {
    this.subscriptions.forEach((s) => {
      if (s && typeof s.unsubscribe === 'function') {
        s.unsubscribe();
      }
    });
    this.subscriptions = [];
  }
}

export class BaseTerminalTabComponent {
  sessionChanged$ = new Subject<any>();
  session: any = null;
  profile: any = {};

  sendInput(_data: string): void {
    // mock
  }
}

export class BaseSession {
  output$ = new Subject<string>();
}
