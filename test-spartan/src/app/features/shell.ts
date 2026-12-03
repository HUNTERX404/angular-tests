import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth';
import { ThemeService } from '../core/theme';
import { StorageService } from '../core/storage';
import { LIBRARY } from '../core/variant';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon, UI],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
})
export class Shell {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly storage = inject(StorageService);
  readonly library = LIBRARY;
  readonly menuOpen = signal(false);
  readonly links = [
    { path: '/dashboard', label: 'نظرة عامة', icon: 'grid' },
    { path: '/transactions', label: 'سجل المعاملات', icon: 'file' },
    { path: '/activity', label: 'سجل النشاط', icon: 'activity' },
    { path: '/settings', label: 'إعدادات الجهة', icon: 'settings' },
  ];
}
