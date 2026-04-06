import { Injectable } from '@angular/core';
import { SettingsTabProvider } from 'tabby-settings';
import { PostConnectActionsSettingsTabComponent } from './settingsTab.component';

@Injectable()
export class PostConnectActionsSettingsTabProvider extends SettingsTabProvider {
  id = 'post-connect-actions';
  icon = 'play';
  title = 'Post-Connect Actions';

  getComponentType(): any {
    return PostConnectActionsSettingsTabComponent;
  }
}
