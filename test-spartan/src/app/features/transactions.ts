import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  resource,
  signal,
} from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormField, form } from '@angular/forms/signals';
import { DemoApi } from '../core/demo-api';
import { AuthService } from '../core/auth';
import { StorageService } from '../core/storage';
import { AGENCIES, CaseRecord, DEFAULT_QUERY, Query, STATUS_LABELS } from '../core/models';
import { DialogService } from '../shared/dialogs';
import { NoticeService } from '../shared/notifications';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
import { RecordTable } from '../shared/record-table';
@Component({
  selector: 'app-transactions',
  imports: [RouterLink, FormField, UI, Icon, RecordTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transactions.html',
})
export class TransactionsPage {
  readonly api = inject(DemoApi);
  readonly auth = inject(AuthService);
  private readonly storage = inject(StorageService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialogs = inject(DialogService);
  private readonly notice = inject(NoticeService);
  readonly labels = STATUS_LABELS;
  readonly agencies = AGENCIES;
  readonly filters = signal({
    search: '',
    status: this.route.snapshot.queryParamMap.get('status') ?? '',
    agency: '',
  });
  readonly filterForm = form(this.filters);
  readonly query = signal<Query>({ ...DEFAULT_QUERY, size: this.storage.read('page-size', 8) });
  readonly selected = signal<string[]>([]);
  readonly busy = signal(false);
  readonly result = resource({
    params: () => ({ q: this.query(), version: this.api.records() }),
    loader: ({ params, abortSignal }) => this.api.list(params.q, abortSignal),
  });
  readonly rows = computed(() => (this.result.hasValue() ? this.result.value().items : []));
  readonly total = computed(() => (this.result.hasValue() ? this.result.value().total : 0));
  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.query().size)));
  readonly hasFilters = computed(() => Object.values(this.filters()).some(Boolean));
  constructor() {
    effect((onCleanup) => {
      const f = this.filters();
      const timer = setTimeout(() => {
        this.query.update((q) => ({ ...q, ...f, page: 0 }));
      }, 300);
      onCleanup(() => clearTimeout(timer));
    });
    effect(() => {
      if (!this.result.isLoading() && this.result.hasValue() && this.query().page >= this.pages())
        this.query.update((q) => ({ ...q, page: this.pages() - 1 }));
    });
  }
  toggle(id: string): void {
    this.selected.update((ids) => (ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id]));
  }
  setStatus(status: string): void {
    this.filters.update((v) => ({ ...v, status }));
  }
  setAgency(agency: string): void {
    this.filters.update((v) => ({ ...v, agency }));
  }
  selectPage(): void {
    const ids = this.rows().map((r) => r.id);
    const all = ids.every((id) => this.selected().includes(id));
    this.selected.update((selected) =>
      all ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])],
    );
  }
  sort(event: { active: string; direction: string }): void {
    this.query.update((q) => ({
      ...q,
      sort: event.active,
      direction: event.direction === 'asc' ? 'asc' : 'desc',
      page: 0,
    }));
  }
  page(change: number): void {
    this.query.update((q) => ({
      ...q,
      page: Math.max(0, Math.min(this.pages() - 1, q.page + change)),
    }));
  }
  size(value: number): void {
    this.storage.write('page-size', value);
    this.query.update((q) => ({ ...q, size: value, page: 0 }));
  }
  clear(): void {
    this.filterForm().reset({ search: '', status: '', agency: '' });
    void this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }
  details(row: CaseRecord): void {
    void this.dialogs.details(row);
  }
  async remove(row?: CaseRecord): Promise<void> {
    if (this.busy()) return;
    const ids = row ? [row.id] : this.selected();
    if (!ids.length || !this.auth.isAdmin()) return;
    const confirmed = await this.dialogs.confirm({
      title: row ? 'حذف هذه المعاملة؟' : `حذف ${ids.length} معاملات؟`,
      description: row
        ? `${row.reference} · ${row.title}. سيُسجّل الحذف في سجل النشاط.`
        : 'يشمل الحذف العناصر المحددة عبر كل الصفحات. راجع العدد قبل التأكيد. لا يمكن التراجع عن هذا الإجراء.',
      confirm: 'تأكيد الحذف',
      danger: true,
    });
    if (!confirmed) return;
    this.busy.set(true);
    try {
      await this.api.delete(ids);
      this.selected.update((s) => s.filter((id) => !ids.includes(id)));
      this.notice.show('تم حذف المعاملات وتحديث السجل.');
    } catch (error) {
      this.notice.show((error as Error).message, true);
    } finally {
      this.busy.set(false);
    }
  }
  exportCsv(): void {
    const rows = this.selected().length
      ? this.api.records().filter((r) => this.selected().includes(r.id))
      : this.api
          .records()
          .filter(
            (r) =>
              (!this.query().status || r.status === this.query().status) &&
              (!this.query().agency || r.agency === this.query().agency) &&
              (!this.query().search ||
                [r.title, r.reference, r.applicant, r.agency]
                  .join(' ')
                  .toLowerCase()
                  .includes(this.query().search.toLowerCase())),
          );
    const quote = (v: string) =>
      '"' + (/^[=+@\-\t\r]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"';
    const csv =
      '\ufeff' +
      [
        ['الرقم المرجعي', 'العنوان', 'الجهة', 'مقدم الطلب', 'الحالة', 'الاستحقاق'],
        ...rows.map((r) => [
          r.reference,
          r.title,
          r.agency,
          r.applicant,
          this.labels[r.status],
          r.dueDate,
        ]),
      ]
        .map((r) => r.map(quote).join(','))
        .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diwan-transactions.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.notice.show(`تم تصدير ${rows.length} معاملة.`);
  }
}
