import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme';
import { Notifications } from './shared/notifications';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Notifications],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a class="skip-link" href="#main">تجاوز إلى المحتوى</a
    ><router-outlet /><app-notifications />`,
})
export class App {
  readonly theme = inject(ThemeService);
}
