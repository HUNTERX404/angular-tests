import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Status, STATUS_LABELS } from '../core/models';
@Component({
  selector: 'app-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="status" [attr.data-status]="value()"
    ><span class="status-dot"></span>{{ labels[value()] }}</span
  >`,
})
export class StatusBadge {
  value = input.required<Status>();
  labels = STATUS_LABELS;
}
