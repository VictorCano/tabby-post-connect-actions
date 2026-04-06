import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import TabbyCoreModule, { ConfigProvider } from 'tabby-core';
import { TerminalDecorator } from 'tabby-terminal';
import { SettingsTabProvider } from 'tabby-settings';
import { PostConnectActionsConfigProvider } from './configProvider';
import { PostConnectDecorator } from './postConnectDecorator';
import { PostConnectActionsSettingsTabProvider } from './settingsTabProvider';
import { PostConnectActionsSettingsTabComponent } from './settingsTab.component';

@NgModule({
  imports: [CommonModule, FormsModule, TabbyCoreModule],
  providers: [
    { provide: ConfigProvider, useClass: PostConnectActionsConfigProvider, multi: true },
    { provide: TerminalDecorator, useClass: PostConnectDecorator, multi: true },
    { provide: SettingsTabProvider, useClass: PostConnectActionsSettingsTabProvider, multi: true },
  ],
  entryComponents: [PostConnectActionsSettingsTabComponent],
  declarations: [PostConnectActionsSettingsTabComponent],
})
export default class PostConnectActionsModule {}
