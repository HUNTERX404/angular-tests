import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth';
import { StorageService } from './storage';
import { AGENCIES, AuditEvent, CaseRecord, PageResult, Query, RecordDraft } from './models';
import { seedAudit, seedRecords } from './seed';
export class ApiError extends Error {
  constructor(
    message: string,
    readonly field?: keyof RecordDraft,
  ) {
    super(message);
  }
}
export function filterRecords(records: CaseRecord[], q: Query): PageResult {
  const search = q.search.trim().toLocaleLowerCase('ar');
  const filtered = records.filter(
    (r) =>
      (!search ||
        [r.title, r.reference, r.applicant, r.agency].some((v) =>
          v.toLocaleLowerCase('ar').includes(search),
        )) &&
      (!q.status || r.status === q.status) &&
      (!q.agency || r.agency === q.agency),
  );
  filtered.sort(
    (a, b) =>
      String(a[q.sort as keyof CaseRecord] ?? '').localeCompare(
        String(b[q.sort as keyof CaseRecord] ?? ''),
        'ar',
        { numeric: true },
      ) * (q.direction === 'asc' ? 1 : -1),
  );
  return { items: filtered.slice(q.page * q.size, (q.page + 1) * q.size), total: filtered.length };
}
@Injectable({ providedIn: 'root' })
export class DemoApi {
  private readonly storage = inject(StorageService);
  private readonly auth = inject(AuthService);
  readonly records = signal<CaseRecord[]>(this.storage.read('records', seedRecords()));
  readonly events = signal<AuditEvent[]>(this.storage.read('events', seedAudit()));
  readonly failNextRead = signal(false);
  readonly failNextWrite = signal(false);
  readonly latency = signal(450);
  readonly stats = computed(() => ({
    total: this.records().length,
    review: this.records().filter((r) => r.status === 'review').length,
    approved: this.records().filter((r) => r.status === 'approved').length,
    urgent: this.records().filter((r) => r.priority !== 'normal' && r.status !== 'approved').length,
  }));
  private delay(abort?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (abort?.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      const timer = setTimeout(() => {
        abort?.removeEventListener('abort', onAbort);
        resolve();
      }, this.latency());
      abort?.addEventListener('abort', onAbort, { once: true });
    });
  }
  async list(q: Query, abort?: AbortSignal): Promise<PageResult> {
    await this.delay(abort);
    if (this.failNextRead()) {
      this.failNextRead.set(false);
      throw new ApiError('تعذر جلب المعاملات. أعد المحاولة؛ بياناتك محفوظة.');
    }
    return filterRecords(this.records(), q);
  }
  async searchAgencies(search: string, abort?: AbortSignal): Promise<string[]> {
    await this.delay(abort);
    return AGENCIES.filter((v) => v.includes(search.trim()));
  }
  async save(draft: RecordDraft, id?: string): Promise<CaseRecord> {
    if (!this.auth.user()) throw new ApiError('انتهت الجلسة. سجل الدخول مجددًا.');
    await this.delay();
    if (this.failNextWrite()) {
      this.failNextWrite.set(false);
      throw new ApiError('فشل الحفظ التجريبي. احتفظنا بكل القيم؛ جرّب مجددًا.');
    }
    if (
      this.records().some(
        (r) => r.reference.toLowerCase() === draft.reference.trim().toLowerCase() && r.id !== id,
      )
    )
      throw new ApiError('هذا الرقم المرجعي مستخدم. اختر رقمًا آخر.', 'reference');
    if (id && !this.records().some((r) => r.id === id))
      throw new ApiError('لم تعد المعاملة موجودة. ارجع إلى السجل.');
    const now = new Date().toISOString();
    const row: CaseRecord = {
      ...draft,
      reference: draft.reference.trim(),
      title: draft.title.trim(),
      id: id ?? crypto.randomUUID(),
      createdAt: id ? this.records().find((r) => r.id === id)!.createdAt : now,
      updatedAt: now,
    };
    this.records.update((rows) => (id ? rows.map((r) => (r.id === id ? row : r)) : [row, ...rows]));
    this.persist();
    this.audit(id ? 'تعديل معاملة' : 'إضافة معاملة', row.reference);
    return row;
  }
  async delete(ids: string[]): Promise<void> {
    if (!this.auth.isAdmin()) throw new ApiError('الحذف متاح للمسؤول فقط.');
    await this.delay();
    if (this.failNextWrite()) {
      this.failNextWrite.set(false);
      throw new ApiError('تعذر الحذف التجريبي. لم تُحذف أي معاملة.');
    }
    const actual = this.records().filter((r) => ids.includes(r.id));
    this.records.update((rows) => rows.filter((r) => !ids.includes(r.id)));
    this.persist();
    this.audit('حذف معاملات', actual.map((r) => r.reference).join('، '));
  }
  async reset(): Promise<void> {
    if (!this.auth.isAdmin()) throw new ApiError('إعادة البيانات متاحة للمسؤول فقط.');
    await this.delay();
    this.records.set(seedRecords());
    this.events.set(seedAudit());
    this.persist();
    this.audit('إعادة البيانات التجريبية', '64 معاملة');
  }
  audit(action: string, subject: string): void {
    this.events.update((events) =>
      [
        {
          id: crypto.randomUUID(),
          action,
          subject,
          actor: this.auth.user()?.name ?? 'زائر',
          at: new Date().toISOString(),
        },
        ...events,
      ].slice(0, 200),
    );
    this.storage.write('events', this.events());
  }
  private persist(): void {
    this.storage.write('records', this.records());
  }
}
