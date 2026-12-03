import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DemoApi } from '../core/demo-api';
import { AuthService } from '../core/auth';
import { LIBRARY } from '../core/variant';
import { DialogService } from '../shared/dialogs';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
import { StatusBadge } from '../shared/status';
import { RecordTable } from '../shared/record-table';
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, UI, Icon, RecordTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
})
export class DashboardPage {
  readonly api = inject(DemoApi);
  readonly auth = inject(AuthService);
  readonly dialogs = inject(DialogService);
  readonly library = LIBRARY;
  readonly latest = computed(() =>
    [...this.api.records()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
  );
  readonly urgent = computed(() =>
    this.api
      .records()
      .filter((r) => r.priority !== 'normal' && r.status !== 'approved')
      .slice(0, 3),
  );
  readonly week = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const date = `2026-12-${String(3 - i).padStart(2, '0')}`;
      const actualDate = new Date(Date.UTC(2026, 11, 3 - i)).toISOString().slice(0, 10);
      const rows = this.api.records().filter((r) => r.createdAt.startsWith(actualDate));
      return {
        day: ['الخميس', 'الأربعاء', 'الثلاثاء', 'الإثنين', 'الأحد', 'السبت', 'الجمعة'][i],
        date,
        total: rows.length,
        approved: rows.filter((r) => r.status === 'approved').length,
      };
    }).reverse(),
  );
}
