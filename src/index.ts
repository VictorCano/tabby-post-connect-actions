import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigProvider } from 'tabby-core';
import { TerminalDecorator } from 'tabby-terminal';
import { PostConnectActionsConfigProvider } from './configProvider';
import { PostConnectDecorator } from './postConnectDecorator';

@NgModule({
  imports: [CommonModule],
  providers: [
    { provide: ConfigProvider, useClass: PostConnectActionsConfigProvider, multi: true },
    { provide: TerminalDecorator, useClass: PostConnectDecorator, multi: true },
  ],
})
export default class PostConnectActionsModule {}
