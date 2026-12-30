import { Injectable, isDevMode, signal } from '@angular/core';
import { User } from '../http/api.models';

const MODE_KEY = 'studyflash-demo-enabled';

export const DEMO_USER: User = {
  id: 'demo-user', name: 'Estudante Demo', email: 'demo@studyflash.local',
  timezone: 'America/Sao_Paulo', dailyNewLimit: 20, dailyReviewLimit: 100,
  desiredRetention: 0.9, createdAt: '2026-01-01T12:00:00.000Z', updatedAt: '2026-01-01T12:00:00.000Z',
};

@Injectable({ providedIn: 'root' })
export class DemoModeService {
  readonly available = isDevMode();
  readonly enabled = signal(this.available && localStorage.getItem(MODE_KEY) === 'true');

  enable() { if (this.available) { localStorage.setItem(MODE_KEY, 'true'); this.enabled.set(true); } }
  disable() { localStorage.removeItem(MODE_KEY); this.enabled.set(false); }
}
