import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { Icon } from './icon';
@Injectable({ providedIn: 'root' })
export class NoticeService {
  readonly message = signal('');
  readonly error = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  show(message: string, error = false): void {
    clearTimeout(this.timer);
    this.error.set(error);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(''), 6500);
  }
}
@Component({
  selector: 'app-notifications',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="toast-region" aria-live="polite" aria-atomic="true">
    @if (notice.message()) {
      <div class="toast" [class.toast-error]="notice.error()">
        <app-icon [name]="notice.error() ? 'alert' : 'check'" /><span>{{ notice.message() }}</span
        ><button
          class="toast-close"
          type="button"
          aria-label="إغلاق الإشعار"
          (click)="notice.message.set('')"
        >
          <app-icon name="close" />
        </button>
      </div>
    }
  </div>`,
})
export class Notifications {
  readonly notice = inject(NoticeService);
}
