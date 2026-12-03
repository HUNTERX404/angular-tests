import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { StorageService } from './storage';
export const THEMES = [
  { id: 'emerald', label: 'الإدارة المحلية', color: '#176b61', soft: '#e8f4f0', dark: '#8dd8c5' },
  { id: 'blue', label: 'الخدمات العامة', color: '#235da1', soft: '#eaf1fb', dark: '#a2c9ff' },
  { id: 'plum', label: 'الشؤون الإدارية', color: '#75418a', soft: '#f5ecf8', dark: '#e1b5f2' },
] as const;
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly storage = inject(StorageService);
  readonly theme = signal(this.storage.read('theme', 'emerald'));
  readonly dark = signal(this.storage.read('dark', false));
  readonly organization = signal(
    this.storage.read('organization', {
      name: 'الإدارة المحلية',
      email: 'contact@example.gov',
      notifications: true,
    }),
  );
  constructor() {
    effect(() => {
      const config = THEMES.find((t) => t.id === this.theme()) ?? THEMES[0];
      const root = this.doc.documentElement;
      root.style.setProperty('--app-primary', this.dark() ? config.dark : config.color);
      root.style.setProperty('--app-on-primary', this.dark() ? '#102a28' : '#ffffff');
      root.style.setProperty('--app-primary-soft', this.dark() ? '#203b3d' : config.soft);
      root.classList.toggle('dark', this.dark());
      root.style.colorScheme = this.dark() ? 'dark' : 'light';
      root.lang = 'ar';
      root.dir = 'rtl';
      this.storage.write('theme', config.id);
      this.storage.write('dark', this.dark());
    });
  }
}
