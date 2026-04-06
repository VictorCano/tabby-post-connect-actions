import { Component } from '@angular/core';
import { ConfigService } from 'tabby-core';
import { DEFAULT_PROFILE_CONFIG, PostConnectActionsProfileConfig } from './configProvider';

interface ProfileEntry {
  id: string;
  name: string;
  type: string;
  config: PostConnectActionsProfileConfig;
}

@Component({
  template: require('./settingsTab.component.pug'),
})
export class PostConnectActionsSettingsTabComponent {
  profiles: ProfileEntry[] = [];
  availableProfiles: { id: string; name: string; type: string }[] = [];
  selectedProfileId = '';

  constructor(public config: ConfigService) {
    this.loadProfiles();
  }

  loadProfiles(): void {
    const store = this.config.store;
    if (!store.postConnectActions) {
      store.postConnectActions = { profiles: {} };
    }
    if (!store.postConnectActions.profiles) {
      store.postConnectActions.profiles = {};
    }

    const allProfiles: any[] = store.profiles || [];
    const configuredIds = store.postConnectActions.profiles;

    this.profiles = [];
    for (const id of Object.keys(configuredIds)) {
      const match = allProfiles.find((p: any) => p.id === id);
      this.profiles.push({
        id,
        name: match?.name || id,
        type: match?.type || 'unknown',
        config: { ...DEFAULT_PROFILE_CONFIG, ...configuredIds[id] },
      });
    }

    this.availableProfiles = allProfiles
      .filter((p: any) => p.id && !configuredIds[p.id])
      .map((p: any) => ({ id: p.id, name: p.name || p.id, type: p.type || 'unknown' }));
  }

  addProfile(): void {
    if (!this.selectedProfileId) return;

    this.config.store.postConnectActions.profiles[this.selectedProfileId] = {
      ...DEFAULT_PROFILE_CONFIG,
    };
    this.config.save();
    this.selectedProfileId = '';
    this.loadProfiles();
  }

  removeProfile(index: number): void {
    const profile = this.profiles[index];
    delete this.config.store.postConnectActions.profiles[profile.id];
    this.config.save();
    this.loadProfiles();
  }

  save(): void {
    for (const profile of this.profiles) {
      this.config.store.postConnectActions.profiles[profile.id] = { ...profile.config };
    }
    this.config.save();
  }
}
