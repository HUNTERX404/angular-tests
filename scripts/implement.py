from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
COMMON = {}
def common(path, text):
    COMMON[path] = text.strip() + '\n'

common('src/app/core/models.ts', r'''
export type Status = 'new' | 'review' | 'approved' | 'returned';
export type Priority = 'normal' | 'urgent' | 'critical';
export type Role = 'admin' | 'staff';
export interface User { name: string; email: string; role: Role; }
export interface RecordDraft {
  reference: string; title: string; applicant: string; email: string; agency: string;
  status: Status; priority: Priority; dueDate: string; confidential: boolean;
  departments: string[]; notes: string;
}
export interface CaseRecord extends RecordDraft { id: string; createdAt: string; updatedAt: string; }
export interface AuditEvent { id: string; action: string; subject: string; actor: string; at: string; }
export interface Query { search: string; status: string; agency: string; sort: string; direction: 'asc' | 'desc'; page: number; size: number; }
export interface PageResult { items: CaseRecord[]; total: number; }
export const STATUS_LABELS: Record<Status, string> = { new: 'جديدة', review: 'قيد المراجعة', approved: 'معتمدة', returned: 'معادة للاستكمال' };
export const PRIORITY_LABELS: Record<Priority, string> = { normal: 'عادية', urgent: 'عاجلة', critical: 'عاجلة جدًا' };
export const AGENCIES = ['وزارة الإدارة المحلية', 'وزارة المالية', 'وزارة التربية', 'وزارة الصحة', 'وزارة النقل', 'محافظة دمشق', 'محافظة ريف دمشق', 'مديرية الخدمات', 'مديرية الموارد البشرية', 'هيئة التخطيط', 'مديرية الشؤون القانونية', 'المؤسسة العامة للمياه'];
export const DEPARTMENTS = ['التدقيق', 'الشؤون القانونية', 'الأرشيف', 'المتابعة'];
export const EMPTY_DRAFT: RecordDraft = { reference: '', title: '', applicant: '', email: '', agency: '', status: 'new', priority: 'normal', dueDate: '', confidential: false, departments: [], notes: '' };
export const DEFAULT_QUERY: Query = { search: '', status: '', agency: '', sort: 'createdAt', direction: 'desc', page: 0, size: 8 };
''')

common('src/app/core/seed.ts', r'''
import { AGENCIES, AuditEvent, CaseRecord, Priority, Status } from './models';
const titles = ['طلب اعتماد خطة عمل', 'تجديد ترخيص منشأة', 'تخصيص اعتمادات مالية', 'مراجعة عقد توريد', 'طلب صيانة مبنى خدمي', 'تحديث بيانات موظف', 'موافقة على مشروع تطوير', 'طلب استكمال وثائق', 'إحالة كتاب رسمي', 'دراسة احتياجات المديرية', 'تسوية مستحقات مالية', 'طلب بيان خدمات'];
const people = ['نور السمان', 'سارة الأحمد', 'أحمد الخطيب', 'لينا الحسن', 'عمر العلي', 'ريم منصور', 'خالد حمدان', 'هدى صالح'];
export function seedRecords(): CaseRecord[] {
  return Array.from({ length: 64 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 3 - Math.floor(i / 3), 9 + i % 7));
    return { id: `case-${i + 1}`, reference: `DW-2026-${String(1064 - i).padStart(4, '0')}`,
      title: titles[i % titles.length], applicant: people[i % people.length], email: `citizen${i + 1}@example.com`,
      agency: AGENCIES[i % AGENCIES.length], status: (['new', 'review', 'approved', 'review', 'returned', 'approved', 'new', 'review'] as Status[])[i % 8],
      priority: (['normal', 'urgent', 'normal', 'normal', 'critical'] as Priority[])[i % 5],
      dueDate: `2026-12-${String(5 + i % 20).padStart(2, '0')}`, confidential: i % 9 === 0,
      departments: i % 2 ? ['التدقيق', 'المتابعة'] : ['الأرشيف'], notes: 'بيانات توضيحية لتجربة سير المعاملة. جميع الأسماء والمعلومات تجريبية.',
      createdAt: date.toISOString(), updatedAt: date.toISOString() };
  });
}
export function seedAudit(): AuditEvent[] {
  return [
    { id: 'a1', action: 'اعتماد معاملة', subject: 'DW-2026-1062', actor: 'سارة الأحمد', at: '2026-12-03T10:35:00Z' },
    { id: 'a2', action: 'إضافة معاملة', subject: 'DW-2026-1064', actor: 'نور السمان', at: '2026-12-03T09:18:00Z' },
    { id: 'a3', action: 'إعادة للاستكمال', subject: 'DW-2026-1060', actor: 'أحمد الخطيب', at: '2026-12-02T13:40:00Z' },
  ];
}
''')

common('src/app/core/storage.ts', r'''
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LIBRARY } from './variant';
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly available = signal(true);
  private readonly memory = new Map<string, unknown>();
  read<T>(key: string, fallback: T): T {
    if (!this.browser) return fallback;
    try { const data = localStorage.getItem(`diwan-${LIBRARY.id}-${key}`); return data ? JSON.parse(data) as T : fallback; }
    catch { this.available.set(false); return (this.memory.get(key) as T) ?? fallback; }
  }
  write(key: string, value: unknown): void {
    this.memory.set(key, value);
    if (this.browser) { try { localStorage.setItem(`diwan-${LIBRARY.id}-${key}`, JSON.stringify(value)); } catch { this.available.set(false); } }
  }
  remove(key: string): void { this.memory.delete(key); if (this.browser) { try { localStorage.removeItem(`diwan-${LIBRARY.id}-${key}`); } catch { this.available.set(false); } } }
}
''')

common('src/app/core/auth.ts', r'''
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';
import { StorageService } from './storage';
import { User } from './models';
export const DEMO_PASSWORD = 'Diwan2026!';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  readonly user = signal<User | null>(this.restore());
  readonly isAdmin = computed(() => this.user()?.role === 'admin');
  private restore(): User | null {
    const u = this.storage.read<User | null>('session', null);
    return u && (u.role === 'admin' || u.role === 'staff') && typeof u.email === 'string' ? u : null;
  }
  async login(email: string, password: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 650));
    if (password !== DEMO_PASSWORD || !['admin@diwan.demo', 'staff@diwan.demo'].includes(email.toLowerCase())) return false;
    const admin = email.toLowerCase().startsWith('admin');
    const user: User = { email: email.toLowerCase(), name: admin ? 'نور السمان' : 'سارة الأحمد', role: admin ? 'admin' : 'staff' };
    this.user.set(user); this.storage.write('session', user); return true;
  }
  logout(): void { this.user.set(null); this.storage.remove('session'); void this.router.navigateByUrl('/login'); }
}
export const authGuard: CanActivateFn = (_, state) => inject(AuthService).user() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
export interface PendingChanges { canLeave(): boolean | Promise<boolean>; }
export const pendingChangesGuard: CanDeactivateFn<PendingChanges> = component => component.canLeave();
''')

common('src/app/core/demo-api.ts', r'''
import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth';
import { StorageService } from './storage';
import { AGENCIES, AuditEvent, CaseRecord, PageResult, Query, RecordDraft } from './models';
import { seedAudit, seedRecords } from './seed';
export class ApiError extends Error { constructor(message: string, readonly field?: keyof RecordDraft) { super(message); } }
export function filterRecords(records: CaseRecord[], q: Query): PageResult {
  const search = q.search.trim().toLocaleLowerCase('ar');
  const filtered = records.filter(r => (!search || [r.title, r.reference, r.applicant, r.agency].some(v => v.toLocaleLowerCase('ar').includes(search))) && (!q.status || r.status === q.status) && (!q.agency || r.agency === q.agency));
  filtered.sort((a, b) => String(a[q.sort as keyof CaseRecord] ?? '').localeCompare(String(b[q.sort as keyof CaseRecord] ?? ''), 'ar', { numeric: true }) * (q.direction === 'asc' ? 1 : -1));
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
  readonly stats = computed(() => ({ total: this.records().length, review: this.records().filter(r => r.status === 'review').length, approved: this.records().filter(r => r.status === 'approved').length, urgent: this.records().filter(r => r.priority !== 'normal' && r.status !== 'approved').length }));
  private delay(abort?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (abort?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
      const onAbort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); };
      const timer = setTimeout(() => { abort?.removeEventListener('abort', onAbort); resolve(); }, this.latency());
      abort?.addEventListener('abort', onAbort, { once: true });
    });
  }
  async list(q: Query, abort?: AbortSignal): Promise<PageResult> {
    await this.delay(abort);
    if (this.failNextRead()) { this.failNextRead.set(false); throw new ApiError('تعذر جلب المعاملات. أعد المحاولة؛ بياناتك محفوظة.'); }
    return filterRecords(this.records(), q);
  }
  async searchAgencies(search: string, abort?: AbortSignal): Promise<string[]> { await this.delay(abort); return AGENCIES.filter(v => v.includes(search.trim())); }
  async save(draft: RecordDraft, id?: string): Promise<CaseRecord> {
    if (!this.auth.user()) throw new ApiError('انتهت الجلسة. سجل الدخول مجددًا.');
    await this.delay();
    if (this.failNextWrite()) { this.failNextWrite.set(false); throw new ApiError('فشل الحفظ التجريبي. احتفظنا بكل القيم؛ جرّب مجددًا.'); }
    if (this.records().some(r => r.reference.toLowerCase() === draft.reference.trim().toLowerCase() && r.id !== id)) throw new ApiError('هذا الرقم المرجعي مستخدم. اختر رقمًا آخر.', 'reference');
    if (id && !this.records().some(r => r.id === id)) throw new ApiError('لم تعد المعاملة موجودة. ارجع إلى السجل.');
    const now = new Date().toISOString();
    const row: CaseRecord = { ...draft, reference: draft.reference.trim(), title: draft.title.trim(), id: id ?? crypto.randomUUID(), createdAt: id ? this.records().find(r => r.id === id)!.createdAt : now, updatedAt: now };
    this.records.update(rows => id ? rows.map(r => r.id === id ? row : r) : [row, ...rows]);
    this.persist(); this.audit(id ? 'تعديل معاملة' : 'إضافة معاملة', row.reference); return row;
  }
  async delete(ids: string[]): Promise<void> {
    if (!this.auth.isAdmin()) throw new ApiError('الحذف متاح للمسؤول فقط.');
    await this.delay();
    if (this.failNextWrite()) { this.failNextWrite.set(false); throw new ApiError('تعذر الحذف التجريبي. لم تُحذف أي معاملة.'); }
    const actual = this.records().filter(r => ids.includes(r.id));
    this.records.update(rows => rows.filter(r => !ids.includes(r.id))); this.persist();
    this.audit('حذف معاملات', actual.map(r => r.reference).join('، '));
  }
  async reset(): Promise<void> {
    if (!this.auth.isAdmin()) throw new ApiError('إعادة البيانات متاحة للمسؤول فقط.');
    await this.delay(); this.records.set(seedRecords()); this.events.set(seedAudit()); this.persist(); this.audit('إعادة البيانات التجريبية', '64 معاملة');
  }
  audit(action: string, subject: string): void { this.events.update(events => [{ id: crypto.randomUUID(), action, subject, actor: this.auth.user()?.name ?? 'زائر', at: new Date().toISOString() }, ...events].slice(0, 200)); this.storage.write('events', this.events()); }
  private persist(): void { this.storage.write('records', this.records()); }
}
''')

common('src/app/core/theme.ts', r'''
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
  readonly organization = signal(this.storage.read('organization',{name:'الإدارة المحلية',email:'contact@example.gov',notifications:true}));
  constructor() {
    effect(() => {
      const config = THEMES.find(t => t.id === this.theme()) ?? THEMES[0];
      const root = this.doc.documentElement;
      root.style.setProperty('--app-primary', this.dark() ? config.dark : config.color);
      root.style.setProperty('--app-on-primary', this.dark() ? '#102a28' : '#ffffff');
      root.style.setProperty('--app-primary-soft', this.dark() ? '#203b3d' : config.soft);
      root.classList.toggle('dark', this.dark()); root.style.colorScheme = this.dark() ? 'dark' : 'light';
      root.lang = 'ar'; root.dir = 'rtl';
      this.storage.write('theme', config.id); this.storage.write('dark', this.dark());
    });
  }
}
''')

common('src/app/shared/icon.ts', r'''
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
// Small, consistent geometric icon set, drawn as inline paths; no external font/network.
@Component({ selector: 'app-icon', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="paths[name()] || paths['file']" /></svg>`,
  host: { 'aria-hidden': 'true', 'class': 'app-icon' } })
export class Icon {
  readonly name = input('file');
  readonly paths: Record<string, string> = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h5',
    plus: 'M12 5v14 M5 12h14', search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    chevron: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6', close: 'M6 6l12 12 M18 6L6 18',
    check: 'M5 12l4 4L19 6', clock: 'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    edit: 'M16 3l5 5 M4 16L17 3a2 2 0 0 1 3 3L7 19l-4 1z',
    trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
    settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
    book: 'M12 5v16 M3 3c4-1 7 0 9 2 2-2 5-3 9-2v16c-4-1-7 0-9 2-2-2-5-3-9-2z',
    code: 'M8 5L2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18',
    logout: 'M9 4H4v16h5 M10 12h12 M17 7l5 5-5 5',
    menu: 'M4 6h16 M4 12h16 M4 18h16', building: 'M4 21V5l8-3 8 3v16 M2 21h20 M8 7h1 M15 7h1 M8 11h1 M15 11h1 M10 21v-6h4v6',
    shield: 'M12 2l9 4v6c0 5-9 10-9 10S3 17 3 12V6z M8 12l3 3 5-6',
    activity: 'M3 12h4l3-9 4 18 3-9h4', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
    sun: 'M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
    refresh: 'M20 7a9 9 0 1 0 1 9 M20 2v5h-5', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    alert: 'M12 3L2 21h20z M12 9v5 M12 17v.1', copy: 'M9 9h12v12H9z M15 9V3H3v12h6',
    lock: 'M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 14v4',
  };
}
''')

common('src/app/shared/status.ts', r'''
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Status, STATUS_LABELS } from '../core/models';
@Component({ selector: 'app-status', changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<span class="status" [attr.data-status]="value()"><span class="status-dot"></span>{{ labels[value()] }}</span>` })
export class StatusBadge { value = input.required<Status>(); labels = STATUS_LABELS; }
''')

common('src/app/app.ts', r'''
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme';
import { Notifications } from './shared/notifications';
@Component({ selector: 'app-root', imports: [RouterOutlet, Notifications], changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<a class="skip-link" href="#main">تجاوز إلى المحتوى</a><router-outlet /><app-notifications />` })
export class App { readonly theme = inject(ThemeService); }
''')

common('src/app/app.config.ts', r'''
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withComponentInputBinding } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideClientHydration(withEventReplay())]
};
''')

common('src/app/app.routes.ts', r'''
import { Routes } from '@angular/router';
import { authGuard, pendingChangesGuard } from './core/auth';
export const routes: Routes = [
  { path: 'login', title: 'تسجيل الدخول · ديوان', loadComponent: () => import('./features/login').then(m => m.LoginPage) },
  { path: 'guide', title: 'دليل المطور · ديوان', loadComponent: () => import('./features/guide').then(m => m.GuidePage) },
  { path: 'lab', title: 'مختبر Signal Forms · ديوان', loadComponent: () => import('./features/lab').then(m => m.LabPage) },
  { path: '', canActivate: [authGuard], loadComponent: () => import('./features/shell').then(m => m.Shell), children: [
    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    { path: 'dashboard', title: 'نظرة عامة · ديوان', loadComponent: () => import('./features/dashboard').then(m => m.DashboardPage) },
    { path: 'transactions', title: 'سجل المعاملات · ديوان', loadComponent: () => import('./features/transactions').then(m => m.TransactionsPage) },
    { path: 'transactions/new', title: 'معاملة جديدة · ديوان', canDeactivate: [pendingChangesGuard], loadComponent: () => import('./features/editor').then(m => m.EditorPage) },
    { path: 'transactions/:id/edit', title: 'تعديل المعاملة · ديوان', canDeactivate: [pendingChangesGuard], loadComponent: () => import('./features/editor').then(m => m.EditorPage) },
    { path: 'activity', title: 'سجل النشاط · ديوان', loadComponent: () => import('./features/activity').then(m => m.ActivityPage) },
    { path: 'settings', title: 'إعدادات الجهة · ديوان', loadComponent: () => import('./features/settings').then(m => m.SettingsPage) },
  ] },
  { path: '**', redirectTo: 'dashboard' },
];
''')

common('src/app/app.routes.server.ts', r'''
import { RenderMode, ServerRoute } from '@angular/ssr';
// Browser-local demo data is rendered on the client; keep the SSR scaffold without reading storage on the server.
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Client }];
''')

common('src/app/shared/field-errors.ts', r'''
import { ChangeDetectionStrategy, Component, input, Signal } from '@angular/core';
type ErrorField = () => { touched: Signal<boolean>; invalid: Signal<boolean>; errors: Signal<readonly { kind: string; message?: string }[]> };
@Component({ selector: 'app-field-errors', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (field()().touched() && field()().invalid()) { <span class="field-error" [id]="errorId()">@for (e of field()().errors(); track $index) { <span>{{ e.message }}</span> }</span> }` })
export class FieldErrors { readonly field = input.required<ErrorField>(); readonly errorId = input(''); }
''')

common('src/app/shared/notifications.ts', r'''
import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { Icon } from './icon';
@Injectable({ providedIn: 'root' })
export class NoticeService {
  readonly message = signal(''); readonly error = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  show(message: string, error = false): void { clearTimeout(this.timer); this.error.set(error); this.message.set(message); this.timer = setTimeout(() => this.message.set(''), 6500); }
}
@Component({ selector: 'app-notifications', imports: [Icon], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="toast-region" aria-live="polite" aria-atomic="true">@if (notice.message()) { <div class="toast" [class.toast-error]="notice.error()"><app-icon [name]="notice.error() ? 'alert' : 'check'" /><span>{{ notice.message() }}</span><button class="toast-close" type="button" aria-label="إغلاق الإشعار" (click)="notice.message.set('')"><app-icon name="close" /></button></div> }</div>` })
export class Notifications { readonly notice = inject(NoticeService); }
''')

common('src/app/shared/priority-control.ts', r'''
import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Priority, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui';
@Component({ selector: 'app-priority', imports: [UI], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="priority-options" role="radiogroup" aria-label="أولوية المعاملة" (focusout)="onBlur($event)">
    @for (option of options; track option) { <button UI_OUTLINE type="button" role="radio" [attr.aria-checked]="value() === option" [class.selected]="value() === option" [disabled]="disabled()" [attr.tabindex]="value() === option ? 0 : -1" (keydown)="onKey($event, option)" (click)="value.set(option)">{{ labels[option] }}</button> }
  </div>` })
export class PriorityControl implements FormValueControl<Priority> {
  readonly value = model<Priority>('normal'); readonly disabled = input(false); readonly touch = output<void>();
  readonly options: Priority[] = ['normal', 'urgent', 'critical']; readonly labels = PRIORITY_LABELS;
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  onBlur(event: FocusEvent): void { if (!this.element.nativeElement.contains(event.relatedTarget as Node)) this.touch.emit(); }
  onKey(event: KeyboardEvent, option: Priority): void {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = this.options.indexOf(option);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? 1 : 2)) % 3;
    this.value.set(this.options[next]); this.element.nativeElement.querySelectorAll('button')[next]?.focus();
  }
  focus(options?: FocusOptions): void { this.element.nativeElement.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus(options); }
}
''')

common('src/app/shared/agency-control.ts', r'''
import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, model, output, resource, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { DemoApi } from '../core/demo-api';
import { UI } from './ui';
import { Icon } from './icon';
@Component({ selector: 'app-agency', imports: [UI, Icon], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="agency-picker" (focusout)="blur($event)">
    <div class="agency-search"><input UI_INPUT [id]="controlId()" role="combobox" autocomplete="off" [attr.aria-expanded]="opened()" [attr.aria-controls]="controlId() + '-options'" aria-autocomplete="list" [attr.aria-activedescendant]="opened() && active() >= 0 ? controlId() + '-option-' + active() : null" [value]="opened() ? query() : value()" [disabled]="disabled()" [attr.aria-invalid]="invalid()" [attr.aria-describedby]="describedBy() || null" (focus)="open()" (input)="search($any($event.target).value)" (keydown)="key($event)" placeholder="ابحث عن جهة…" /><app-icon name="search" /></div>
    @if (opened()) { <div class="agency-options" role="listbox" [id]="controlId() + '-options'" aria-label="نتائج الجهات" [attr.aria-busy]="results.isLoading()">
      @if (results.isLoading()) { <p class="muted" role="status">جارٍ البحث عن الجهات…</p> }
      @else { @for (agency of results.value() ?? []; track agency; let i = $index) { <button UI_GHOST type="button" role="option" tabindex="-1" [id]="controlId() + '-option-' + i" [attr.aria-selected]="value() === agency" [class.active]="active() === i" (mousedown)="$event.preventDefault()" (click)="select(agency)">{{ agency }} @if (value() === agency) { <app-icon name="check" /> }</button> } @empty { <p class="muted">لا توجد جهة مطابقة.</p> } }
    </div> }
  </div>` })
export class AgencyControl implements FormValueControl<string> {
  private readonly api = inject(DemoApi); private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  readonly value = model(''); readonly disabled = input(false); readonly invalid = input(false); readonly touch = output<void>();
  readonly controlId = input('agency'); readonly describedBy = input('');
  readonly query = signal(''); private readonly debounced = signal(''); readonly opened = signal(false); readonly active = signal(-1);
  readonly results = resource({ params: () => this.opened() ? this.debounced() : undefined, loader: ({ params, abortSignal }) => this.api.searchAgencies(params, abortSignal) });
  constructor() { effect(onCleanup => { const query = this.query(); const timer = setTimeout(() => this.debounced.set(query), 250); onCleanup(() => clearTimeout(timer)); }); }
  open(): void { if (this.opened()) return; this.query.set(''); this.debounced.set(''); this.opened.set(true); this.active.set(-1); }
  search(value: string): void { this.query.set(value); this.opened.set(true); this.active.set(-1); }
  select(value: string): void { this.value.set(value); this.opened.set(false); this.active.set(-1); }
  blur(event: FocusEvent): void { if (!this.el.nativeElement.contains(event.relatedTarget as Node)) { this.opened.set(false); this.touch.emit(); } }
  key(event: KeyboardEvent): void {
    const options = this.results.value() ?? [];
    if (event.key === 'Escape') { event.preventDefault(); this.opened.set(false); }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); this.open(); this.active.set(options.length ? (this.active() + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length : -1); }
    if (event.key === 'Enter' && this.opened()) { event.preventDefault(); if (options[this.active()]) this.select(options[this.active()]); }
  }
  focus(options?: FocusOptions): void { this.el.nativeElement.querySelector('input')?.focus(options); }
}
''')

common('src/app/shared/departments-control.ts', r'''
import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { DEPARTMENTS } from '../core/models';
import { UI } from './ui';
@Component({ selector: 'app-departments', imports: [UI], changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<fieldset class="department-options" (focusout)="blur($event)"><legend class="sr-only">الأقسام المعنية</legend>@for (d of options; track d) { UI_DEPARTMENT_CHECK }</fieldset>` })
export class DepartmentsControl implements FormValueControl<string[]> {
  readonly value = model<string[]>([]); readonly disabled = input(false); readonly touch = output<void>(); readonly options = DEPARTMENTS;
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  toggle(department: string, checked: boolean): void { this.value.update(v => checked ? [...new Set([...v, department])] : v.filter(d => d !== department)); }
  blur(event: FocusEvent): void { if (!this.el.nativeElement.contains(event.relatedTarget as Node)) this.touch.emit(); }
  focus(options?: FocusOptions): void { this.el.nativeElement.querySelector<HTMLElement>('button,input')?.focus(options); }
}
''')

common('src/app/features/shell.ts', r'''
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth';
import { ThemeService } from '../core/theme';
import { StorageService } from '../core/storage';
import { LIBRARY } from '../core/variant';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
@Component({ selector: 'app-shell', imports: [RouterLink, RouterLinkActive, RouterOutlet, Icon, UI], changeDetection: ChangeDetectionStrategy.OnPush,
 templateUrl: './shell.html' })
export class Shell {
  readonly auth = inject(AuthService); readonly theme = inject(ThemeService); readonly storage = inject(StorageService);
  readonly library = LIBRARY; readonly menuOpen = signal(false);
  readonly links = [{ path: '/dashboard', label: 'نظرة عامة', icon: 'grid' }, { path: '/transactions', label: 'سجل المعاملات', icon: 'file' }, { path: '/activity', label: 'سجل النشاط', icon: 'activity' }, { path: '/settings', label: 'إعدادات الجهة', icon: 'settings' }];
}
''')

common('src/app/features/shell.html', r'''
<div class="workspace" [class.nav-open]="menuOpen()">
  @if (menuOpen()) { <button class="nav-scrim" type="button" aria-label="إغلاق التنقل" (click)="menuOpen.set(false)"></button> }
  <aside class="sidebar" aria-label="التنقل الرئيسي">
    <a class="brand" routerLink="/dashboard"><span class="brand-symbol"><app-icon name="building" /></span><span><strong>ديوان<span class="brand-dot">.</span></strong><small>إدارة المعاملات الحكومية</small></span></a>
    <div class="workspace-picker"><span class="agency-monogram">إ م</span><span>{{ theme.organization().name }}<small>بيئة تجريبية · {{ library.name }}</small></span><app-icon name="down" /></div>
    <nav>@for (link of links; track link.path) { <a [routerLink]="link.path" routerLinkActive="active" (click)="menuOpen.set(false)"><app-icon [name]="link.icon" />{{ link.label }}</a> }</nav>
    <div class="sidebar-learning"><p>مساحة المطوّر</p><a routerLink="/guide"><app-icon name="book" />الدليل والمقارنة</a><a routerLink="/lab"><app-icon name="code" />مختبر Signal Forms<span class="mini-tag">حيّ</span></a></div>
    <div class="sidebar-bottom"><span class="library-mark">{{ library.short }}</span><p>{{ library.name }}<small>Angular 22 · Zoneless</small></p><span class="version">v1.0</span></div>
  </aside>
  <div class="workspace-body">
    <header class="topbar"><div class="topbar-context"><button UI_GHOST class="mobile-nav-toggle" type="button" [attr.aria-expanded]="menuOpen()" aria-label="فتح قائمة التنقل" (click)="menuOpen.update(v => !v)"><app-icon name="menu" /></button><span>مساحة العمل</span><span class="divider-slash">/</span><strong>بوابة المعاملات</strong></div><div class="topbar-actions"><a UI_GHOST routerLink="/guide" class="header-guide"><app-icon name="book" />كيف بُنيت؟</a><button UI_GHOST type="button" [attr.aria-label]="theme.dark() ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'" (click)="theme.dark.update(v => !v)"><app-icon name="sun" /></button>UI_USER_MENU</div></header>
    @if (!storage.available()) { <div class="storage-warning" role="status">التخزين المحلي غير متاح؛ التغييرات محفوظة لهذه الجلسة فقط.</div> }
    <main id="main" class="main-content" tabindex="-1"><router-outlet /></main>
    <footer class="app-footer"><span>ديوان · بيانات توضيحية، جميع الأسماء تجريبية</span><a routerLink="/guide" [queryParams]="{section: 'architecture'}">{{ library.name }} · اكتشف البنية</a></footer>
  </div>
</div>
''')

common('src/app/features/login.ts', r'''
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, required, email, minLength, submit } from '@angular/forms/signals';
import { AuthService, DEMO_PASSWORD } from '../core/auth';
import { LIBRARY } from '../core/variant';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
import { FieldErrors } from '../shared/field-errors';
@Component({ selector: 'app-login', imports: [FormField, RouterLink, UI, Icon, FieldErrors], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './login.html' })
export class LoginPage {
  readonly auth = inject(AuthService); private readonly router = inject(Router); private readonly route = inject(ActivatedRoute);
  readonly library = LIBRARY; readonly showPassword = signal(false); readonly error = signal('');
  readonly model = signal({ email: 'admin@diwan.demo', password: DEMO_PASSWORD });
  readonly loginForm = form(this.model, p => { required(p.email, { message: 'أدخل البريد الإلكتروني.' }); email(p.email, { message: 'أدخل بريدًا إلكترونيًا صحيحًا.' }); required(p.password, { message: 'أدخل كلمة المرور.' }); minLength(p.password, 8, { message: 'كلمة المرور 8 أحرف على الأقل.' }); });
  useAccount(role: 'admin' | 'staff'): void { this.loginForm().reset({ email: `${role}@diwan.demo`, password: DEMO_PASSWORD }); this.error.set(''); }
  async onSubmit(event: Event): Promise<void> {
    event.preventDefault(); this.error.set('');
    await submit(this.loginForm, { action: async () => {
      const { email, password } = this.model();
      if (!await this.auth.login(email, password)) { this.error.set('البريد أو كلمة المرور غير صحيحين. استخدم أحد الحسابين التجريبيين.'); return { kind: 'server', message: 'بيانات الدخول غير صحيحة.' }; }
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(returnUrl?.startsWith('/') && !returnUrl.startsWith('//') && !returnUrl.startsWith('/login') ? returnUrl : '/dashboard');
      return undefined;
    } });
  }
}
''')

common('src/app/shared/dialogs.ts', r'''
import { ChangeDetectionStrategy, Component, Injectable, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { CaseRecord, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui';
import { StatusBadge } from './status';
import { Icon } from './icon';
UI_DIALOG_IMPORTS
export interface DialogData { title: string; description: string; confirm?: string; danger?: boolean; record?: CaseRecord; }
@Component({ selector: 'app-confirm-dialog', imports: [UI, StatusBadge, Icon, DatePipe, UI_DIALOG_COMPONENT_IMPORTS], changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="dialog-inner" dir="rtl"><div class="dialog-icon" [class.destructive]="data.danger"><app-icon [name]="data.record ? 'file' : data.danger ? 'trash' : 'alert'" /></div><h2 UI_DIALOG_TITLE>{{ data.title }}</h2><p UI_DIALOG_DESCRIPTION class="muted">{{ data.description }}</p>
    @if (data.record; as r) { <dl class="record-details"><div><dt>الرقم المرجعي</dt><dd class="mono">{{ r.reference }}</dd></div><div><dt>الحالة</dt><dd><app-status [value]="r.status" /></dd></div><div><dt>الجهة</dt><dd>{{ r.agency }}</dd></div><div><dt>مقدّم الطلب</dt><dd>{{ r.applicant }}</dd></div><div><dt>البريد</dt><dd dir="ltr">{{ r.email }}</dd></div><div><dt>الأولوية</dt><dd>{{ priorities[r.priority] }}</dd></div><div><dt>الاستحقاق</dt><dd>{{ r.dueDate }}</dd></div><div><dt>الأقسام المعنية</dt><dd>{{ r.departments.join('، ') || 'غير محدد' }}</dd></div><div><dt>السرية</dt><dd>{{ r.confidential ? 'مراسلة سرية' : 'عادية' }}</dd></div><div><dt>آخر تعديل</dt><dd>{{ r.updatedAt | date:'yyyy/MM/dd HH:mm' }}</dd></div></dl><p class="detail-note">{{ r.notes || 'لا توجد ملاحظات.' }}</p> }
    <div class="dialog-actions"><button UI_OUTLINE type="button" data-cancel (click)="close(false)">{{ data.confirm ? 'إلغاء' : 'إغلاق' }}</button>@if (data.confirm) { <button UI_PRIMARY type="button" [class.danger-button]="data.danger" (click)="close(true)">{{ data.confirm }}</button> }</div>
  </div>` })
export class ConfirmDialog {
  UI_DIALOG_INJECTION
  readonly priorities = PRIORITY_LABELS;
  priorityLabel(priority: keyof typeof PRIORITY_LABELS): string { return PRIORITY_LABELS[priority]; }
  close(value: boolean): void { this.ref.close(value); }
}
@Injectable({ providedIn: 'root' })
export class DialogService {
  UI_DIALOG_SERVICE
  details(record: CaseRecord): Promise<boolean> { return this.confirm({ title: record.title, description: 'تفاصيل المعاملة كما هي محفوظة الآن.', record }); }
}
''')

common('src/app/features/dashboard.ts', r'''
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
@Component({ selector: 'app-dashboard', imports: [RouterLink, DatePipe, UI, Icon, RecordTable], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './dashboard.html' })
export class DashboardPage {
  readonly api = inject(DemoApi); readonly auth = inject(AuthService); readonly dialogs = inject(DialogService); readonly library = LIBRARY;
  readonly latest = computed(() => [...this.api.records()].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,5));
  readonly urgent = computed(() => this.api.records().filter(r => r.priority !== 'normal' && r.status !== 'approved').slice(0,3));
  readonly week = computed(() => Array.from({ length: 7 }, (_, i) => {
    const date = `2026-12-${String(3 - i).padStart(2,'0')}`;
    const actualDate = new Date(Date.UTC(2026, 11, 3-i)).toISOString().slice(0,10);
    const rows = this.api.records().filter(r => r.createdAt.startsWith(actualDate));
    return { day: ['الخميس','الأربعاء','الثلاثاء','الإثنين','الأحد','السبت','الجمعة'][i], date, total: rows.length, approved: rows.filter(r=>r.status==='approved').length };
  }).reverse());
}
''')

common('src/app/features/dashboard.html', r'''
<section class="page-heading"><div><h1>نظرة عامة</h1><p>أهلًا {{ auth.user()?.name }}، إليك صورة العمل في جهتك.</p></div><a UI_PRIMARY routerLink="/transactions/new"><app-icon name="plus" />معاملة جديدة</a></section>
<div class="summary-strip"><div><span class="summary-icon"><app-icon name="file" /></span><span>إجمالي المعاملات<strong>{{ api.stats().total }}</strong></span><small>في سجل الجهة</small></div><div><span class="summary-icon amber"><app-icon name="clock" /></span><span>قيد المراجعة<strong>{{ api.stats().review }}</strong></span><small>بانتظار الإجراء</small></div><div><span class="summary-icon green"><app-icon name="check" /></span><span>معاملات معتمدة<strong>{{ api.stats().approved }}</strong></span><small>اكتملت إجراءاتها</small></div><div><span class="summary-icon rose"><app-icon name="alert" /></span><span>معاملات عاجلة<strong>{{ api.stats().urgent }}</strong></span><small>تحتاج أولوية المتابعة</small></div></div>
<div class="overview-grid"><section class="panel trend-panel"><div class="panel-heading"><div><h2>حركة المعاملات</h2><p>آخر 7 أيام في مجموعة البيانات التجريبية</p></div><div class="chart-legend"><span><i></i>الواردة</span><span><i class="secondary"></i>المعتمدة</span></div></div><div class="chart" role="img" aria-label="مقارنة الوارد والمعتمد من 27 تشرين الثاني إلى 3 كانون الأول 2026">@for (day of week(); track day.day) { <div class="chart-column"><div class="bar-group" [attr.title]="day.day + ': ' + day.total + ' واردة، ' + day.approved + ' معتمدة'"><span class="bar" [style.height.%]="day.total * 22 + 3"><b>{{ day.total }}</b></span><span class="bar secondary" [style.height.%]="day.approved * 22 + 3"><b>{{ day.approved }}</b></span></div><span>{{ day.day }}</span></div> }</div></section><section class="panel urgent-panel"><div class="panel-heading"><div><h2>تحتاج انتباهك</h2><p>أولوية اليوم تبدأ من هنا</p></div><span class="count-tag">{{ api.stats().urgent }}</span></div>@for (row of urgent(); track row.id) { <button type="button" class="attention-row" (click)="dialogs.details(row)"><span class="priority-marker" [attr.data-priority]="row.priority"></span><span><strong>{{ row.title }}</strong><small>{{ row.reference }} · {{ row.agency }}</small></span><app-icon name="chevron" /></button> } @empty { <p class="empty-small">لا توجد معاملات عاجلة. كل شيء تحت المتابعة.</p> }<a class="panel-link" routerLink="/transactions" [queryParams]="{status: 'review'}">عرض معاملات المراجعة</a></section></div>
<section class="panel recent-panel"><div class="panel-heading"><div><h2>أحدث المعاملات</h2><p>آخر ما وصل إلى سجل الجهة</p></div><a UI_GHOST routerLink="/transactions">عرض السجل كاملًا</a></div><app-record-table [rows]="latest()" [compact]="true" [showSelection]="false" (details)="dialogs.details($event)" /></section>
<section class="dashboard-bottom"><div class="recent-activity"><h2>آخر النشاطات</h2>@for (event of api.events().slice(0,3); track event.id) { <div class="activity-preview"><span class="activity-icon"><app-icon name="activity" /></span><div><strong>{{ event.action }}</strong><p>{{ event.actor }} · <span class="mono">{{ event.subject }}</span></p></div><time>{{ event.at | date:'MM/dd HH:mm' }}</time></div> }<a class="text-link" routerLink="/activity">فتح سجل النشاط</a></div><div class="learning-prompt"><app-icon name="code" /><h2>من الواجهة إلى الكود</h2><p>جرّب Signal Forms وافهم كيف تُبنى هذه النسخة بـ{{ library.name }}، ثم قارنها بالنسخة الأخرى.</p><div class="button-row"><a UI_OUTLINE routerLink="/lab">فتح المختبر</a><a class="text-link" routerLink="/guide">قراءة الدليل</a></div></div></section>
''')

common('src/app/features/transactions.ts', r'''
import { ChangeDetectionStrategy, Component, computed, effect, inject, resource, signal } from '@angular/core';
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
@Component({ selector: 'app-transactions', imports: [RouterLink, FormField, UI, Icon, RecordTable], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './transactions.html' })
export class TransactionsPage {
  readonly api = inject(DemoApi); readonly auth = inject(AuthService); private readonly storage = inject(StorageService);
  private readonly route = inject(ActivatedRoute); private readonly router = inject(Router); private readonly dialogs = inject(DialogService); private readonly notice = inject(NoticeService);
  readonly labels = STATUS_LABELS; readonly agencies = AGENCIES;
  readonly filters = signal({ search: '', status: this.route.snapshot.queryParamMap.get('status') ?? '', agency: '' });
  readonly filterForm = form(this.filters);
  readonly query = signal<Query>({ ...DEFAULT_QUERY, size: this.storage.read('page-size', 8) });
  readonly selected = signal<string[]>([]); readonly busy = signal(false);
  readonly result = resource({ params: () => ({ q: this.query(), version: this.api.records() }), loader: ({ params, abortSignal }) => this.api.list(params.q, abortSignal) });
  readonly rows = computed(() => this.result.hasValue() ? this.result.value().items : []);
  readonly total = computed(() => this.result.hasValue() ? this.result.value().total : 0);
  readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.query().size)));
  readonly hasFilters = computed(() => Object.values(this.filters()).some(Boolean));
  constructor() {
    effect(onCleanup => { const f = this.filters(); const timer = setTimeout(() => { this.query.update(q => ({...q, ...f, page: 0})); }, 300); onCleanup(() => clearTimeout(timer)); });
    effect(() => { if (!this.result.isLoading() && this.result.hasValue() && this.query().page >= this.pages()) this.query.update(q => ({ ...q, page: this.pages() - 1 })); });
  }
  toggle(id: string): void { this.selected.update(ids => ids.includes(id) ? ids.filter(v => v !== id) : [...ids, id]); }
  setStatus(status: string): void { this.filters.update(v=>({...v,status})); }
  setAgency(agency: string): void { this.filters.update(v=>({...v,agency})); }
  selectPage(): void { const ids = this.rows().map(r => r.id); const all = ids.every(id => this.selected().includes(id)); this.selected.update(selected => all ? selected.filter(id => !ids.includes(id)) : [...new Set([...selected, ...ids])]); }
  sort(event: { active: string; direction: string }): void { this.query.update(q => ({ ...q, sort: event.active, direction: event.direction === 'asc' ? 'asc' : 'desc', page: 0 })); }
  page(change: number): void { this.query.update(q => ({ ...q, page: Math.max(0, Math.min(this.pages()-1, q.page + change)) })); }
  size(value: number): void { this.storage.write('page-size', value); this.query.update(q=>({...q, size:value, page:0})); }
  clear(): void { this.filterForm().reset({ search: '', status: '', agency: '' }); void this.router.navigate([], { relativeTo: this.route, queryParams: {} }); }
  details(row: CaseRecord): void { void this.dialogs.details(row); }
  async remove(row?: CaseRecord): Promise<void> {
    if (this.busy()) return;
    const ids = row ? [row.id] : this.selected(); if (!ids.length || !this.auth.isAdmin()) return;
    const confirmed = await this.dialogs.confirm({ title: row ? 'حذف هذه المعاملة؟' : `حذف ${ids.length} معاملات؟`, description: row ? `${row.reference} · ${row.title}. سيُسجّل الحذف في سجل النشاط.` : 'يشمل الحذف العناصر المحددة عبر كل الصفحات. راجع العدد قبل التأكيد. لا يمكن التراجع عن هذا الإجراء.', confirm: 'تأكيد الحذف', danger: true });
    if (!confirmed) return;
    this.busy.set(true);
    try { await this.api.delete(ids); this.selected.update(s => s.filter(id => !ids.includes(id))); this.notice.show('تم حذف المعاملات وتحديث السجل.'); }
    catch (error) { this.notice.show((error as Error).message, true); }
    finally { this.busy.set(false); }
  }
  exportCsv(): void {
    const rows = this.selected().length ? this.api.records().filter(r => this.selected().includes(r.id)) : this.api.records().filter(r => (!this.query().status || r.status===this.query().status) && (!this.query().agency || r.agency===this.query().agency) && (!this.query().search || [r.title,r.reference,r.applicant,r.agency].join(' ').toLowerCase().includes(this.query().search.toLowerCase())));
    const quote = (v: string) => '"' + (/^[=+@\-\t\r]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"';
    const csv = '\ufeff' + [['الرقم المرجعي','العنوان','الجهة','مقدم الطلب','الحالة','الاستحقاق'], ...rows.map(r=>[r.reference,r.title,r.agency,r.applicant,this.labels[r.status],r.dueDate])].map(r=>r.map(quote).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href=url; a.download='diwan-transactions.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url), 1000); this.notice.show(`تم تصدير ${rows.length} معاملة.`);
  }
}
''')

common('src/app/features/editor.ts', r'''
import { ChangeDetectionStrategy, Component, HostListener, computed, inject, signal } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormField, form, required, email, minLength, maxLength, pattern, submit } from '@angular/forms/signals';
import { DemoApi, ApiError } from '../core/demo-api';
import { EMPTY_DRAFT, RecordDraft, STATUS_LABELS } from '../core/models';
import { DialogService } from '../shared/dialogs';
import { NoticeService } from '../shared/notifications';
import { FieldErrors } from '../shared/field-errors';
import { AgencyControl } from '../shared/agency-control';
import { DepartmentsControl } from '../shared/departments-control';
import { PriorityControl } from '../shared/priority-control';
import { UI } from '../shared/ui'; import { Icon } from '../shared/icon';
@Component({ selector: 'app-editor', imports: [RouterLink, FormField, UI, Icon, FieldErrors, PriorityControl, AgencyControl, DepartmentsControl], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './editor.html' })
export class EditorPage {
  private readonly route = inject(ActivatedRoute); private readonly router = inject(Router); readonly api = inject(DemoApi);
  private readonly dialogs = inject(DialogService); private readonly notice = inject(NoticeService);
  readonly id = this.route.snapshot.paramMap.get('id'); readonly existing = this.api.records().find(r=>r.id===this.id);
  readonly missing = !!this.id && !this.existing; readonly saved = signal(false); readonly error = signal(''); readonly attempted = signal(false);
  readonly model = signal<RecordDraft>(this.existing ? { ...this.existing, departments:[...this.existing.departments] } : { ...EMPTY_DRAFT, departments: [], reference: `DW-2026-${Math.max(1064, ...this.api.records().map(r => Number(r.reference.split('-').at(-1)) || 0)) + 1}` });
  readonly recordForm = form(this.model, p => {
    required(p.reference, {message:'أدخل الرقم المرجعي.'}); pattern(p.reference, /^[A-Za-z0-9-]{4,30}$/, {message:'استخدم 4–30 حرفًا إنجليزيًا أو رقمًا أو شرطة.'});
    required(p.title, {message:'أدخل عنوان المعاملة.'}); minLength(p.title, 5, {message:'العنوان 5 أحرف على الأقل.'}); maxLength(p.title, 120, {message:'العنوان 120 حرفًا كحد أقصى.'});
    required(p.applicant, {message:'أدخل اسم مقدّم الطلب.'}); minLength(p.applicant, 3, {message:'الاسم 3 أحرف على الأقل.'});
    required(p.email, {message:'أدخل بريد التواصل.'}); email(p.email, {message:'أدخل بريدًا إلكترونيًا صحيحًا.'});
    required(p.agency, {message:'اختر جهة من نتائج البحث.'}); required(p.dueDate, {message:'حدد تاريخ الاستحقاق.'});
    required(p.departments, {message:'اختر قسمًا واحدًا على الأقل.'}); maxLength(p.notes, 1000, {message:'الملاحظات 1000 حرف كحد أقصى.'});
  });
  readonly summary = computed(() => this.recordForm().errorSummary().map(e => e.message).filter(Boolean));
  async onSubmit(event: Event): Promise<void> {
    event.preventDefault(); this.error.set(''); this.attempted.set(true);
    await submit(this.recordForm, { action: async () => {
      try { await this.api.save(this.model(), this.id ?? undefined); this.saved.set(true); this.notice.show(this.id ? 'تم حفظ تعديلات المعاملة.' : 'تمت إضافة المعاملة بنجاح.'); await this.router.navigateByUrl('/transactions'); return undefined; }
      catch(error) { const e = error as ApiError; this.error.set(e.message); return { fieldTree: e.field === 'reference' ? this.recordForm.reference : this.recordForm, kind:'server', message:e.message }; }
    } });
  }
  canLeave(): boolean | Promise<boolean> { return this.saved() || !this.recordForm().dirty() ? true : this.dialogs.confirm({ title:'مغادرة بدون حفظ؟', description:'لديك تغييرات لم تُحفظ. يمكنك إلغاء المغادرة للمتابعة.', confirm:'مغادرة بدون حفظ', danger:true }); }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent): void { if (this.recordForm().dirty() && !this.saved()) event.preventDefault(); }
}
''')

common('src/app/features/activity.ts', r'''
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common'; import { FormField, form } from '@angular/forms/signals';
import { DemoApi } from '../core/demo-api'; import { UI } from '../shared/ui'; import { Icon } from '../shared/icon';
@Component({ selector:'app-activity', imports:[UI,Icon,DatePipe,FormField], changeDetection:ChangeDetectionStrategy.OnPush,
 template:`<section class="page-heading"><div><h1>سجل النشاط</h1><p>أثر واضح لكل إضافة وتعديل وحذف داخل هذه النسخة.</p></div><span class="library-pill">{{ api.events().length }} أحداث</span></section><section class="panel"><div class="filter-toolbar"><div class="search-field"><app-icon name="search" /><input UI_INPUT aria-label="البحث في النشاط" [formField]="searchForm.search" placeholder="ابحث بالإجراء، المستخدم أو الرقم المرجعي…" /></div></div><div class="audit-list">@for (event of filtered(); track event.id) { <article class="audit-event"><span class="activity-icon"><app-icon name="activity" /></span><div><h2>{{ event.action }}</h2><p>{{ event.actor }}</p><code>{{ event.subject }}</code></div><time>{{ event.at | date:'yyyy/MM/dd' }}<small>{{ event.at | date:'HH:mm' }}</small></time></article> } @empty { <div class="empty-state"><app-icon name="search" /><h2>لا يوجد نشاط مطابق</h2><p>غيّر كلمة البحث أو نفّذ إجراءً في سجل المعاملات.</p></div> }</div></section><p class="page-hint">سجل تعليمي محلي لآخر 200 حدث. في الإنتاج يُسجَّل على الخادم بهوية موثقة وصلاحيات تمنع تعديله.</p>` })
export class ActivityPage { readonly api=inject(DemoApi); readonly model=signal({search:''}); readonly searchForm=form(this.model); readonly filtered=computed(()=>this.api.events().filter(e=>[e.action,e.actor,e.subject].join(' ').includes(this.model().search.trim()))); }
''')

common('src/app/features/settings.ts', r'''
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required, minLength, submit } from '@angular/forms/signals';
import { ThemeService, THEMES } from '../core/theme'; import { AuthService } from '../core/auth'; import { DemoApi } from '../core/demo-api'; import { StorageService } from '../core/storage';
import { LIBRARY } from '../core/variant'; import { DialogService } from '../shared/dialogs'; import { NoticeService } from '../shared/notifications'; import { FieldErrors } from '../shared/field-errors'; import { UI } from '../shared/ui'; import { Icon } from '../shared/icon';
@Component({ selector:'app-settings', imports:[FormField,UI,Icon,FieldErrors], changeDetection:ChangeDetectionStrategy.OnPush, templateUrl:'./settings.html' })
export class SettingsPage {
  readonly theme=inject(ThemeService); readonly auth=inject(AuthService); readonly api=inject(DemoApi); readonly storage=inject(StorageService);
  private readonly dialogs=inject(DialogService); private readonly notice=inject(NoticeService); readonly library=LIBRARY; readonly themes=THEMES; readonly resetting=signal(false);
  readonly model=signal({...this.theme.organization()});
  readonly settingsForm=form(this.model,p=>{required(p.name,{message:'أدخل اسم الجهة.'}); minLength(p.name,3,{message:'اسم الجهة 3 أحرف على الأقل.'});});
  async save(event:Event):Promise<void>{ event.preventDefault(); await submit(this.settingsForm,{action:async()=>{if(!this.auth.isAdmin()){this.notice.show('حفظ إعدادات الجهة متاح للمسؤول فقط.',true); return {kind:'permission',message:'صلاحية المسؤول مطلوبة.'};} await new Promise(r=>setTimeout(r,450)); this.storage.write('organization',this.model()); this.theme.organization.set({...this.model()}); this.api.audit('تحديث إعدادات الجهة',this.model().name); this.notice.show('تم حفظ إعدادات الجهة.'); this.settingsForm().reset(this.model()); return undefined;}}); }
  setTheme(id:string):void { this.theme.theme.set(id); this.notice.show('تم تطبيق هوية الجهة على المكونات والنوافذ.'); }
  async previewDialog():Promise<void>{await this.dialogs.confirm({title:'هويّة الجهة داخل الحوار',description:'اللون والخط والاتجاه موروثة من جذر الصفحة. جرّب التنقل بـTab ثم أغلق الحوار؛ يعود التركيز إلى زر الفتح.',confirm:'فهمت'});}
  async reset():Promise<void>{ if(this.resetting())return; if(!await this.dialogs.confirm({title:'إعادة البيانات التجريبية؟',description:'ستعود المعاملات إلى 64 سجلًا، ويُعاد سجل النشاط. تبقى إعدادات الثيم والجلسة.',confirm:'إعادة البيانات',danger:true}))return; this.resetting.set(true);try{await this.api.reset();this.notice.show('أُعيدت البيانات التجريبية.');}catch(e){this.notice.show((e as Error).message,true);}finally{this.resetting.set(false);} }
}
''')

common('src/app/features/lab.ts', r'''
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common'; import { RouterLink } from '@angular/router';
import { FormField, FormRoot, form, required, email, minLength, validate, disabled, ValidationError } from '@angular/forms/signals';
import { LIBRARY } from '../core/variant'; import { Priority } from '../core/models';
import { PriorityControl } from '../shared/priority-control'; import { AgencyControl } from '../shared/agency-control'; import { DepartmentsControl } from '../shared/departments-control';
import { FieldErrors } from '../shared/field-errors'; import { UI } from '../shared/ui'; import { Icon } from '../shared/icon';
const initial = () => ({name:'',email:'',agency:'',priority:'normal' as Priority,departments:[] as string[],notify:false,accepted:false});
@Component({selector:'app-lab',imports:[RouterLink,JsonPipe,FormField,FormRoot,UI,Icon,FieldErrors,PriorityControl,AgencyControl,DepartmentsControl],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./lab.html'})
export class LabPage {
  readonly library=LIBRARY; readonly model=signal(initial()); readonly locked=signal(false); readonly fail=signal(false); readonly result=signal('');
  readonly labForm=form(this.model,p=>{
    required(p.name,{message:'أدخل اسمًا قبل الإرسال.'});minLength(p.name,3,{message:'الاسم 3 أحرف على الأقل.'});
    email(p.email,{message:'صيغة البريد غير صحيحة.'});
    validate(p.email,({value,valueOf})=>valueOf(p.notify)&&!value()?{kind:'required',message:'البريد مطلوب عند تفعيل الإشعارات.'}:null);
    required(p.agency,{message:'اختر جهة من نتائج البحث.'});required(p.accepted,{message:'الموافقة مطلوبة.'});
    disabled(p,()=>this.locked());
  }, { submission: { action: async (): Promise<ValidationError.WithOptionalFieldTree | undefined> => {
    this.result.set('');
    await new Promise(resolve=>setTimeout(resolve,1200));
    if(this.fail()) return {fieldTree:this.labForm.email,kind:'server',message:'الخادم التجريبي رفض هذا البريد. غيّر البريد وأوقف محاكاة الفشل.'};
    this.result.set('نجح الإرسال. لا يوجد طلب شبكة؛ هذه محاكاة تعليمية لمدة 1.2 ثانية.');
    return undefined;
  } } });
  readonly state=computed(()=>({valid:this.labForm().valid(),dirty:this.labForm().dirty(),touched:this.labForm().touched(),submitting:this.labForm().submitting(),disabled:this.labForm().disabled(),errors:this.labForm().errorSummary().map(e=>({kind:e.kind,message:e.message}))}));
  reset():void{this.locked.set(false);this.labForm().reset(initial());this.result.set('');}
  fill():void{this.model.set({name:'نور السمان',email:'nour@example.com',agency:'وزارة الإدارة المحلية',priority:'urgent',departments:['التدقيق','المتابعة'],notify:true,accepted:true});this.result.set('تغيّر النموذج برمجيًا؛ لاحظ تحديث الحقول دون subscriptions.');}
}
''')

common('src/app/features/transactions.html', r'''
<section class="page-heading"><div><h1>سجل المعاملات</h1><p>استقبل، نظّم، وتابع مسار كل معاملة من مكان واحد.</p></div><div class="button-row"><button UI_OUTLINE type="button" (click)="exportCsv()"><app-icon name="download" />تصدير CSV</button><a UI_PRIMARY routerLink="/transactions/new"><app-icon name="plus" />معاملة جديدة</a></div></section>
<div class="record-tabs" aria-label="تصفية حسب الحالة">@for (tab of [{id: '', label: 'كل المعاملات'}, {id: 'new', label: 'جديدة'}, {id:'review', label:'قيد المراجعة'}, {id:'approved',label:'معتمدة'}, {id:'returned',label:'معادة'}]; track tab.id) { <button type="button" [class.active]="filters().status === tab.id" [attr.aria-pressed]="filters().status === tab.id" (click)="filters.update(v => ({...v, status: tab.id}))">{{ tab.label }}@if (!tab.id) { <span>{{ api.records().length }}</span> }</button> }</div>
<section class="panel records-panel"><div class="filter-toolbar"><div class="search-field"><app-icon name="search" /><input UI_INPUT aria-label="البحث في المعاملات" placeholder="ابحث برقم المعاملة، العنوان أو مقدّم الطلب…" [formField]="filterForm.search" /></div><label class="filter-select"><span class="sr-only">الجهة</span><select [value]="filters().agency" aria-label="تصفية حسب الجهة" (change)="filters.update(v => ({...v, agency: $any($event.target).value}))"><option value="">كل الجهات</option>@for (agency of agencies; track agency) { <option [value]="agency">{{ agency }}</option> }</select><app-icon name="down" /></label>@if (hasFilters()) { <button UI_GHOST type="button" (click)="clear()">مسح الفلاتر</button> }<button UI_GHOST type="button" aria-label="تحديث المعاملات" (click)="result.reload()"><app-icon name="refresh" /></button></div>
  @if (selected().length) { <div class="selection-bar" role="status"><span>تم تحديد <strong>{{ selected().length }}</strong> معاملات عبر الصفحات</span><div class="button-row"><button UI_GHOST type="button" (click)="selected.set([])">إلغاء التحديد</button><button UI_OUTLINE type="button" (click)="exportCsv()">تصدير المحدد</button>@if (auth.isAdmin()) { <button UI_GHOST type="button" class="text-danger" [disabled]="busy()" (click)="remove()">حذف المحدد</button> }</div></div> }
  @if (result.isLoading()) { <div class="table-loading" aria-label="جارٍ تحميل المعاملات" role="status"><span class="spinner"></span>جارٍ جلب المعاملات…<div class="skeleton-lines">@for (i of [1,2,3,4,5]; track i) { <span></span> }</div></div> }
  @else if (result.error()) { <div class="empty-state" role="alert"><app-icon name="alert" /><h2>تعذّر تحميل السجل</h2><p>لم نفقد بياناتك. أعد المحاولة للاتصال بالخدمة التجريبية.</p><button UI_PRIMARY type="button" (click)="result.reload()">إعادة المحاولة</button></div> }
  @else if (!rows().length) { <div class="empty-state"><app-icon name="search" /><h2>{{ hasFilters() ? 'لا توجد نتائج مطابقة' : 'السجل جاهز لأول معاملة' }}</h2><p>{{ hasFilters() ? 'جرّب كلمات أقل أو غيّر الجهة والحالة.' : 'ابدأ بإضافة معاملة جديدة إلى مساحة الجهة.' }}</p>@if (hasFilters()) { <button UI_OUTLINE (click)="clear()">مسح الفلاتر</button> } @else { <a UI_PRIMARY routerLink="/transactions/new">إضافة معاملة</a> }</div> }
  @else { <app-record-table [rows]="rows()" [selected]="selected()" [sort]="query().sort" [direction]="query().direction" [canDelete]="auth.isAdmin()" [busy]="busy()" (toggle)="toggle($event)" (selectPage)="selectPage()" (sortChange)="sort($event)" (details)="details($event)" (remove)="remove($event)" /> }
  <div class="pagination"><span>{{ total() }} نتيجة<span class="pagination-range"> · الصفحة {{ query().page + 1 }} من {{ pages() }}</span></span><div><label>صفوف لكل صفحة <select aria-label="عدد الصفوف في الصفحة" [value]="query().size" (change)="size(+$any($event.target).value)"><option value="8">8</option><option value="16">16</option><option value="32">32</option></select></label><button UI_OUTLINE type="button" aria-label="الصفحة السابقة" [disabled]="query().page === 0 || result.isLoading()" (click)="page(-1)"><app-icon name="chevron" /></button><button UI_OUTLINE type="button" aria-label="الصفحة التالية" [disabled]="query().page + 1 >= pages() || result.isLoading()" (click)="page(1)"><app-icon class="flip" name="chevron" /></button></div></div>
</section><p class="page-hint"><app-icon name="shield" />{{ auth.isAdmin() ? 'أنت مسؤول: يمكنك الإضافة والتعديل والحذف.' : 'أنت موظف: يمكنك الإضافة والتعديل. الحذف متاح للمسؤول.' }} البحث والتصفية والصفحات تُنفّذ عبر خدمة بيانات تجريبية غير متزامنة.</p>
''')

common('src/app/features/guide.ts', r'''
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router'; import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, form } from '@angular/forms/signals';
import { LIBRARY } from '../core/variant'; import { GUIDE, COMPARISON, SOURCES } from './guide-data';
import { UI } from '../shared/ui'; import { Icon } from '../shared/icon'; import { NoticeService } from '../shared/notifications';
@Component({selector:'app-guide',imports:[RouterLink,UI,Icon,FormField],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./guide.html'})
export class GuidePage {
  private readonly route=inject(ActivatedRoute); private readonly router=inject(Router); private readonly notice=inject(NoticeService);
  private readonly params=toSignal(this.route.queryParamMap); readonly library=LIBRARY; readonly sections=GUIDE; readonly comparison=COMPARISON; readonly sources=SOURCES;
  readonly model=signal({search:''}); readonly searchForm=form(this.model); readonly navOpen=signal(false);
  readonly current=computed(()=>this.sections.find(s=>s.id===this.params()?.get('section'))??this.sections[0]);
  readonly matches=computed(()=>{const q=this.model().search.trim().toLowerCase();return q?this.sections.filter(s=>JSON.stringify(s).toLowerCase().includes(q)):[];});
  readonly otherUrl=`http://localhost:${LIBRARY.otherPort}/guide`;
  select(id:string):void {this.navOpen.set(false);this.model.set({search:''});void this.router.navigate(['/guide'],{queryParams:{section:id}});}
  async copy(text:string):Promise<void>{try{await navigator.clipboard.writeText(text);this.notice.show('نُسخ المثال.');}catch{this.notice.show('تعذّر النسخ التلقائي. يمكنك تحديد النص داخل المثال ونسخه.',true);}}
}
''')

common('src/app/features/guide.html', r'''
<div class="docs-page"><header class="docs-topbar"><a class="brand compact-brand" routerLink="/dashboard"><span class="brand-symbol"><app-icon name="building" /></span><strong>ديوان.</strong></a><span class="docs-label">دليل التنفيذ</span><span class="library-pill">{{ library.name }}</span><nav><a UI_GHOST [href]="otherUrl" target="_blank" rel="noopener">نسخة {{ library.otherName }}</a><a UI_OUTLINE routerLink="/dashboard">فتح لوحة التحكم</a></nav></header><div class="docs-layout"><aside class="docs-sidebar"><button UI_OUTLINE type="button" class="docs-nav-toggle" [attr.aria-expanded]="navOpen()" (click)="navOpen.set(!navOpen())"><app-icon name="menu" />موضوعات الدليل</button><div class="docs-nav-content" [class.expanded]="navOpen()"><p class="docs-nav-title">من التجربة إلى القرار</p>@for (section of sections; track section.id) { <button type="button" [class.active]="current().id === section.id" [attr.aria-current]="current().id===section.id ? 'page' : null" (click)="select(section.id)"><app-icon [name]="section.icon" />{{ section.title }}</button> }<a class="docs-lab-link" routerLink="/lab"><app-icon name="code" />مختبر Signal Forms<small>شاهد القيم والحالات مباشرة</small></a></div></aside><main id="main" class="docs-main"><div class="docs-search search-field"><app-icon name="search" /><input UI_INPUT aria-label="البحث في الدليل" [formField]="searchForm.search" placeholder="ابحث عن مكوّن، Signal Forms، الثيم أو الترقية…" /></div>
@if (model().search.trim()) { <section class="search-results"><h1>نتائج البحث</h1>@for (section of matches(); track section.id) { <button type="button" (click)="select(section.id)"><h2>{{ section.title }}</h2><p>{{ section.intro }}</p></button> } @empty { <p>لم نجد نتيجة. جرّب «نموذج»، «جدول»، أو «ثيم».</p> }</section> }
@else { <article class="guide-article"><div class="article-heading"><span class="reading-mark"><app-icon [name]="current().icon" /></span><h1>{{ current().title }}</h1><p class="article-intro">{{ current().intro }}</p></div>@if (current().callout) { <div class="guide-callout"><app-icon name="shield" /><p>{{ current().callout }}</p></div> }
@for (block of current().blocks; track $index) { <section class="guide-block"><h2>{{ block.heading }}</h2>@for (paragraph of block.paragraphs ?? []; track $index) { <p>{{ paragraph }}</p> }@if (block.list) { <ul>@for (item of block.list; track $index) { <li>{{ item }}</li> }</ul> }@if (block.code) { <div class="code-panel"><header><span>{{ block.file || 'مثال' }}</span><button UI_GHOST type="button" (click)="copy(block.code)"><app-icon name="copy" />نسخ</button></header><pre dir="ltr"><code>{{ block.code }}</code></pre></div> }@if (block.link) { <a class="text-link" [routerLink]="block.link">{{ block.linkLabel || 'جرّب المثال' }}</a> }</section> }
@if (current().id === 'comparison') { <div class="comparison-scroll"><table class="comparison-table"><caption>نفس السيناريو، مسؤوليات مختلفة</caption><thead><tr><th>المحور</th><th>Angular Material</th><th>Spartan UI</th><th>ما نختبره هنا</th></tr></thead><tbody>@for (row of comparison; track row.topic) { <tr><th>{{ row.topic }}</th><td>{{ row.material }}</td><td>{{ row.spartan }}</td><td>{{ row.evidence }}</td></tr> }</tbody></table></div> }
@if (current().id === 'sources') { <ul class="source-list">@for (source of sources; track source.url) { <li><a [href]="source.url" target="_blank" rel="noopener">{{ source.title }}<app-icon name="chevron" /></a><p>{{ source.note }}</p></li> }</ul> }
<div class="guide-next"><strong>اقرأ، ثم جرّب بنفسك.</strong><p>الاختبار الحقيقي يربط الشرح بسلوك المكوّن.</p><div class="button-row"><a UI_PRIMARY routerLink="/lab">مختبر Signal Forms</a><a UI_OUTLINE routerLink="/transactions">تجربة سجل المعاملات</a></div></div></article> }
<footer class="docs-footer">دراسة تطبيقية · 3 كانون الأول 2026 · {{ library.name }}<span>الشرح يميّز المحاكاة عن التكامل الإنتاجي.</span></footer></main></div></div>
''')

common('src/app/app.spec.ts', r'''
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { NoticeService } from './shared/notifications';
describe('Application shell', () => {
  beforeEach(() => { localStorage.clear(); TestBed.configureTestingModule({ imports:[App], providers:[provideRouter([])] }); });
  it('creates a zoneless RTL application and accessible live notifications', async () => {
    const fixture=TestBed.createComponent(App); fixture.detectChanges(); await fixture.whenStable();
    expect(document.documentElement.dir).toBe('rtl'); expect(document.documentElement.lang).toBe('ar');
    TestBed.inject(NoticeService).show('تم الحفظ'); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-live="polite"]').textContent).toContain('تم الحفظ');
    TestBed.inject(NoticeService).message.set('');
  });
});
''')

common('src/app/core/demo-api.spec.ts', r'''
import { TestBed } from '@angular/core/testing'; import { provideRouter } from '@angular/router';
import { DemoApi, filterRecords } from './demo-api'; import { AuthService } from './auth';
import { DEFAULT_QUERY, EMPTY_DRAFT, RecordDraft } from './models'; import { seedRecords } from './seed';
describe('Demo data contract',()=>{
  let api:DemoApi; let auth:AuthService;
  const draft=():RecordDraft=>({...EMPTY_DRAFT,reference:'DW-TEST-9000',title:'طلب اختبار جديد',applicant:'مستخدم اختبار',email:'test@example.com',agency:'وزارة الصحة',dueDate:'2026-12-20',departments:['التدقيق']});
  beforeEach(()=>{localStorage.clear();TestBed.configureTestingModule({providers:[provideRouter([])]});auth=TestBed.inject(AuthService);auth.user.set({name:'Tester',email:'admin@diwan.demo',role:'admin'});api=TestBed.inject(DemoApi);api.latency.set(0);});
  it('applies search and filters before server-style pagination',()=>{
    const result=filterRecords(seedRecords(),{...DEFAULT_QUERY,search:'وزارة',status:'review',size:3});
    expect(result.items).toHaveLength(3);expect(result.total).toBeGreaterThan(3);expect(result.items.every(r=>r.status==='review'&&r.agency.includes('وزارة'))).toBe(true);
  });
  it('returns distinct stable IDs across pages',async()=>{
    const first=await api.list(DEFAULT_QUERY);const next=await api.list({...DEFAULT_QUERY,page:1});
    expect(first.total).toBe(64);expect(next.items.some(r=>first.items.some(a=>a.id===r.id))).toBe(false);
  });
  it('creates, updates without duplicating, and records an audit event',async()=>{
    const created=await api.save(draft());expect(api.records()).toHaveLength(65);expect(created.id).toBeTruthy();
    await api.save({...draft(),title:'عنوان بعد التعديل'},created.id);expect(api.records()).toHaveLength(65);
    expect(api.records().find(r=>r.id===created.id)?.title).toBe('عنوان بعد التعديل');expect(api.events()[0].action).toBe('تعديل معاملة');
  });
  it('rejects duplicate references as a field error without mutating data',async()=>{
    await expect(api.save({...draft(),reference:'DW-2026-1064'})).rejects.toMatchObject({field:'reference'});expect(api.records()).toHaveLength(64);
  });
  it('fails the next write once and retains data for retry',async()=>{
    api.failNextWrite.set(true);await expect(api.save(draft())).rejects.toThrow('فشل الحفظ');expect(api.records()).toHaveLength(64);
    await api.save(draft());expect(api.records()).toHaveLength(65);
  });
  it('enforces delete permissions inside the service',async()=>{
    auth.user.set({name:'Staff',email:'staff@diwan.demo',role:'staff'});await expect(api.delete(['case-1'])).rejects.toThrow('للمسؤول');expect(api.records()).toHaveLength(64);
  });
  it('deletes only selected stable IDs from different pages',async()=>{
    await api.delete(['case-1','case-20']);expect(api.records()).toHaveLength(62);expect(api.records().some(r=>['case-1','case-20'].includes(r.id))).toBe(false);
  });
  it('honors request cancellation rather than returning stale data',async()=>{
    api.latency.set(300);const controller=new AbortController();const request=api.list(DEFAULT_QUERY,controller.signal);controller.abort();await expect(request).rejects.toMatchObject({name:'AbortError'});
  });
  it('reports one read failure and succeeds on retry',async()=>{
    api.failNextRead.set(true);await expect(api.list(DEFAULT_QUERY)).rejects.toThrow('تعذر جلب');expect((await api.list(DEFAULT_QUERY)).total).toBe(64);
  });
  it('restores persisted mutations in a fresh service instance',async()=>{
    await api.save(draft());TestBed.resetTestingModule();TestBed.configureTestingModule({providers:[provideRouter([])]});expect(TestBed.inject(DemoApi).records()).toHaveLength(65);
  });
});
''')

common('src/app/features/lab.spec.ts', r'''
import { TestBed } from '@angular/core/testing'; import { provideRouter } from '@angular/router';
import { submit } from '@angular/forms/signals'; import { LabPage } from './lab';
describe('Signal Forms integration with the installed UI library',()=>{
  beforeEach(()=>{localStorage.clear();TestBed.configureTestingModule({imports:[LabPage],providers:[provideRouter([])]});});
  it('requires email only when notifications are enabled',()=>{
    const c=TestBed.createComponent(LabPage).componentInstance;c.fill();c.model.update(v=>({...v,email:'',notify:false}));expect(c.labForm.email().valid()).toBe(true);
    c.model.update(v=>({...v,notify:true}));expect(c.labForm.email().errors().some(e=>e.kind==='required')).toBe(true);
  });
  it('marks empty fields touched on submit and blocks the action',async()=>{
    const c=TestBed.createComponent(LabPage).componentInstance;const action=vi.fn();await submit(c.labForm,{action});expect(action).not.toHaveBeenCalled();expect(c.labForm.name().touched()).toBe(true);
  });
  it('syncs model values into custom controls and UI clicks back into the model',async()=>{
    const fixture=TestBed.createComponent(LabPage);const c=fixture.componentInstance;fixture.detectChanges();c.fill();fixture.detectChanges();await fixture.whenStable();
    const host=fixture.nativeElement as HTMLElement;expect(host.querySelector<HTMLInputElement>('#labForm-name')!.value).toBe('نور السمان');
    const critical=Array.from(host.querySelectorAll<HTMLButtonElement>('app-priority button')).find(b=>b.textContent?.trim()==='عاجلة جدًا')!;critical.click();fixture.detectChanges();expect(c.model().priority).toBe('critical');expect(c.labForm.priority().dirty()).toBe(true);
  });
  it('propagates disabled state into custom controls and resets state',async()=>{
    const fixture=TestBed.createComponent(LabPage);const c=fixture.componentInstance;fixture.detectChanges();c.fill();c.locked.set(true);fixture.detectChanges();await fixture.whenStable();
    expect(c.labForm.priority().disabled()).toBe(true);expect(Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('app-priority button')).every(b=>b.disabled)).toBe(true);
    c.reset();fixture.detectChanges();expect(c.labForm().touched()).toBe(false);expect(c.labForm().dirty()).toBe(false);expect(c.model().name).toBe('');
  });
  it('prevents concurrent submit actions and exposes submitting',async()=>{
    const c=TestBed.createComponent(LabPage).componentInstance;c.fill();let resolve!:()=>void;const deferred=new Promise<void>(r=>resolve=r);const action=vi.fn(async()=>{await deferred;});
    const first=submit(c.labForm,{action});expect(c.labForm().submitting()).toBe(true);await submit(c.labForm,{action});expect(action).toHaveBeenCalledTimes(1);resolve();await first;expect(c.labForm().submitting()).toBe(false);
  });
  it('places a server error on a field and retains all entered values',async()=>{
    const c=TestBed.createComponent(LabPage).componentInstance;c.fill();const original=c.model();await submit(c.labForm,{action:async()=>({fieldTree:c.labForm.email,kind:'server',message:'Rejected'})});expect(c.labForm.email().errors().some(e=>e.kind==='server')).toBe(true);expect(c.model()).toEqual(original);
  });
  it('submits the real DOM form through FormRoot and its configured action',async()=>{
    const fixture=TestBed.createComponent(LabPage);const c=fixture.componentInstance;fixture.detectChanges();c.fill();fixture.detectChanges();
    const event=new Event('submit',{bubbles:true,cancelable:true});(fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);expect(c.labForm().submitting()).toBe(true);
    await vi.waitFor(()=>expect(c.result()).toContain('نجح الإرسال'),{timeout:2500});expect(c.labForm().submitting()).toBe(false);
  });
});
''')

common('src/app/core/auth.spec.ts', r'''
import { TestBed } from '@angular/core/testing'; import { provideRouter, Router } from '@angular/router';
import { AuthService, DEMO_PASSWORD, authGuard } from './auth';
describe('Demo authentication',()=>{
  beforeEach(()=>{localStorage.clear();TestBed.configureTestingModule({providers:[provideRouter([])]});});
  it('rejects bad credentials and establishes the correct demo role',async()=>{
    const auth=TestBed.inject(AuthService);expect(await auth.login('admin@diwan.demo','incorrect')).toBe(false);expect(auth.user()).toBeNull();
    expect(await auth.login('staff@diwan.demo',DEMO_PASSWORD)).toBe(true);expect(auth.isAdmin()).toBe(false);expect(auth.user()?.role).toBe('staff');
  });
  it('redirects anonymous navigation to login with a return URL',()=>{
    const result=TestBed.runInInjectionContext(()=>authGuard({} as never,{url:'/transactions'} as never));expect(TestBed.inject(Router).serializeUrl(result as never)).toContain('/login?returnUrl=%2Ftransactions');
  });
});
''')

def write(project, path, text):
    target = ROOT / project / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(text.strip() + '\n', encoding='utf-8')

def flush():
    for kind in ['material', 'spartan']:
        project = 'test-' + kind
        for path, text in COMMON.items(): write(project, path, transform(text, kind))
        variant_files(kind)

def transform(text, kind):
    replacements = {
      'UI_PRIMARY': 'matButton="filled"' if kind == 'material' else 'hlmBtn',
      'UI_OUTLINE': 'matButton="outlined"' if kind == 'material' else 'hlmBtn variant="outline"',
      'UI_GHOST': 'matButton="text"' if kind == 'material' else 'hlmBtn variant="ghost"',
      'UI_DANGER': 'matButton="filled" class="danger-button"' if kind == 'material' else 'hlmBtn variant="destructive"',
      'UI_INPUT': 'matInput' if kind == 'material' else 'hlmInput',
      'UI_DEPARTMENT_CHECK': '<mat-checkbox [checked]="value().includes(d)" [disabled]="disabled()" (change)="toggle(d, $event.checked)">{{ d }}</mat-checkbox>' if kind == 'material' else '<label class="check-label"><hlm-checkbox [checked]="value().includes(d)" [disabled]="disabled()" (checkedChange)="toggle(d, $event)" />{{ d }}</label>',
      'menuOpen.update(v => !v)': 'menuOpen.set(!menuOpen())',
      'theme.dark.update(v => !v)': 'theme.dark.set(!theme.dark())',
      'showPassword.update(v => !v)': 'showPassword.set(!showPassword())',
      'filters.update(v => ({...v, status: tab.id}))': 'setStatus(tab.id)',
      'filters.update(v => ({...v, agency: $any($event.target).value}))': 'setAgency($any($event.target).value)',
      '[attr.aria-label]="\'تحديد \' + row.reference"':'[aria-label]="\'تحديد \' + row.reference"',
    }
    for a,b in replacements.items(): text = text.replace(a,b)
    return text

def write_editor(kind):
    fields = {
      'REFERENCE':field(kind,'reference','الرقم المرجعي','recordForm','dir="ltr" autocomplete="off"'),
      'TITLE':field(kind,'title','عنوان المعاملة','recordForm','autocomplete="off"'),
      'APPLICANT':field(kind,'applicant','مقدّم الطلب','recordForm','autocomplete="name"'),
      'EMAIL':field(kind,'email','بريد التواصل','recordForm','type="email" autocomplete="email" dir="ltr"'),
      'DUE':field(kind,'dueDate','تاريخ الاستحقاق','recordForm','type="date"'),
      'STATUS':field(kind,'status','حالة المعاملة','recordForm',options='@for (s of [{id:"new",label:"جديدة"},{id:"review",label:"قيد المراجعة"},{id:"approved",label:"معتمدة"},{id:"returned",label:"معادة للاستكمال"}]; track s.id) { <mat-option [value]="s.id">{{ s.label }}</mat-option> }'),
      'NOTES':field(kind,'notes','ملاحظات المعاملة','recordForm','rows="4" placeholder="أضف ما يساعد القسم المعني على متابعة الطلب…"','textarea'),
      'CONFIDENTIAL':'<mat-checkbox [formField]="recordForm.confidential">مراسلة سرية</mat-checkbox>' if kind=='material' else '<label class="check-label"><hlm-checkbox [formField]="recordForm.confidential" inputId="confidential" />مراسلة سرية</label>',
    }
    html=r'''
@if (missing) { <div class="empty-state"><app-icon name="file" /><h1>المعاملة غير موجودة</h1><p>ربما حُذفت أو تغيّر رابطها.</p><a UI_PRIMARY routerLink="/transactions">العودة إلى السجل</a></div> }
@else { <section class="page-heading"><div><a class="text-link back-link" routerLink="/transactions"><app-icon name="chevron" />سجل المعاملات</a><h1>{{ id ? 'تعديل المعاملة' : 'معاملة جديدة' }}</h1><p>{{ id ? 'حدّث البيانات مع الحفاظ على رقم المعاملة ومسارها.' : 'ابدأ بطلب واضح، ثم حدّد الجهة والأقسام المسؤولة.' }}</p></div><span class="draft-label"><app-icon name="file" />{{ id ? 'معاملة محفوظة' : 'قيد الإنشاء' }}</span></section>
<form novalidate (submit)="onSubmit($event)" class="editor-layout"><div class="editor-main">
  @if (error()) { <div class="inline-error" role="alert"><app-icon name="alert" /><span>{{ error() }}</span></div> }
  @if (attempted() && recordForm().invalid()) { <div class="validation-summary" role="alert"><strong>راجع الحقول التالية قبل الحفظ</strong><ul>@for (message of summary(); track $index) { <li>{{ message }}</li> }</ul></div> }
  <section class="panel form-section"><h2>بيانات المعاملة</h2><p>المعلومات الأساسية للتعريف بالطلب والتواصل مع مقدّمه.</p><fieldset [disabled]="recordForm().submitting()" class="form-grid"><legend class="sr-only">المعلومات الأساسية</legend><div>FIELD_REFERENCE</div><div>FIELD_STATUS</div><div class="span-2">FIELD_TITLE</div><div>FIELD_APPLICANT</div><div>FIELD_EMAIL</div></fieldset></section>
  <section class="panel form-section"><h2>التوجيه والمتابعة</h2><p>اختر الجهة من البحث، وحدّد الأقسام المعنية ومستوى الأولوية.</p><fieldset [disabled]="recordForm().submitting()" class="form-grid"><legend class="sr-only">التوجيه والمتابعة</legend><div class="field"><label for="editor-agency">الجهة المسؤولة <span class="required-mark">*</span></label><app-agency [formField]="recordForm.agency" controlId="editor-agency" describedBy="editor-agency-errors" /><app-field-errors [field]="recordForm.agency" errorId="editor-agency-errors" /></div><div>FIELD_DUE</div><div class="span-2 field"><label>الأولوية</label><app-priority [formField]="recordForm.priority" /></div><div class="span-2 field"><label>الأقسام المعنية <span class="required-mark">*</span></label><app-departments [formField]="recordForm.departments" /><app-field-errors [field]="recordForm.departments" /></div><div class="span-2">FIELD_CONFIDENTIAL<p class="field-hint">إشارة تصنيف في هذا النموذج؛ حماية البيانات الفعلية تُطبّق على الخادم.</p></div></fieldset></section>
  <section class="panel form-section"><h2>معلومات إضافية</h2><div class="field">FIELD_NOTES</div><p class="field-hint text-end">{{ model().notes.length }} / 1000</p></section>
  <div class="form-actions"><a UI_OUTLINE routerLink="/transactions" [attr.aria-disabled]="recordForm().submitting()">إلغاء والعودة</a><button UI_PRIMARY type="submit" [disabled]="recordForm().submitting()">@if (recordForm().submitting()) { <span class="spinner"></span>جارٍ الحفظ… } @else { <app-icon name="check" />{{ id ? 'حفظ التعديلات' : 'إضافة المعاملة' }} }</button></div>
</div><aside class="editor-aside"><section class="form-help"><app-icon name="shield" /><h2>طلب مكتمل، متابعة أسرع</h2><p>الحقول ذات النجمة مطلوبة. نتأكد من البيانات قبل الإرسال، وتبقى القيم محفوظة في النموذج إذا تعذّر الحفظ.</p><ol><li><strong>عرّف المعاملة</strong><span>رقم مرجعي فريد وعنوان واضح.</span></li><li><strong>وجّهها للجهة</strong><span>جهة مسؤولة وأقسام مشاركة.</span></li><li><strong>راجع واحفظ</strong><span>تظهر المعاملة مباشرة في السجل.</span></li></ol><p class="field-hint">للتجربة: استخدم <code>DW-2026-1064</code> لرؤية خطأ تكرار الرقم على الحقل.</p></section></aside></form> }
'''
    for key,value in fields.items():html=html.replace('FIELD_'+key,value)
    write('test-'+kind,'src/app/features/editor.html',transform(html,kind))

def write_settings(kind):
    html=r'''
<section class="page-heading"><div><h1>إعدادات الجهة</h1><p>هوية واحدة تظهر باتساق في كل صفحات العمل والنوافذ.</p></div><span class="library-pill">{{ library.name }}</span></section><div class="settings-layout"><div>
<section class="panel form-section"><h2>الهوية والمظهر</h2><p>هذه إعدادات محلية تحاكي ألوان الجهة القادمة من Backend. تُطبَّق فورًا بدون إعادة بناء.</p><div class="theme-options">@for (option of themes; track option.id) { <button type="button" class="theme-option" [class.active]="theme.theme() === option.id" [attr.aria-pressed]="theme.theme() === option.id" (click)="setTheme(option.id)"><span [style.background]="option.color"></span><strong>{{ option.label }}</strong><code>{{ option.color }}</code>@if (theme.theme() === option.id) { <app-icon name="check" /> }</button> }</div><div class="setting-row"><div><strong>الوضع الداكن</strong><p>ألوان أسطح ونصوص وحالات مهيأة للقراءة.</p></div>UI_DARK_SWITCH</div><button UI_OUTLINE type="button" (click)="previewDialog()">اختبار الهوية داخل Dialog</button></section>
<form class="panel form-section" novalidate (submit)="save($event)"><h2>معلومات الجهة</h2><p>مثال إضافي على حفظ نموذج مبني على Signal Forms.</p>FIELD_ORG<div class="setting-row"><div><strong>إشعارات المتابعة</strong><p>تفضيل تجريبي محفوظ محليًا؛ لا تُرسل رسائل.</p></div>UI_NOTIFY_SWITCH</div><button UI_PRIMARY type="submit" [disabled]="!auth.isAdmin() || settingsForm().submitting()">{{ settingsForm().submitting() ? 'جارٍ الحفظ…' : 'حفظ إعدادات الجهة' }}</button>@if (!auth.isAdmin()) { <p class="field-hint">تعديل إعدادات الجهة يتطلب حساب المسؤول. تغيير المظهر متاح للتجربة.</p> }</form>
</div><aside><section class="panel form-section"><h2>محاكاة حالات الخدمة</h2><p>استخدمها لفحص سلوك الواجهة عند الفشل. يتعطل الطلب التالي مرة واحدة فقط.</p><div class="setting-row vertical"><strong>فشل القراءة القادمة</strong><button UI_OUTLINE type="button" (click)="api.failNextRead.set(!api.failNextRead())">{{ api.failNextRead() ? 'مفعّل · إلغاء المحاكاة' : 'تفعيل فشل التحميل' }}</button><span class="field-hint">بعد التفعيل افتح سجل المعاملات أو اضغط تحديث.</span></div><div class="setting-row vertical"><strong>فشل الكتابة القادمة</strong><button UI_OUTLINE type="button" (click)="api.failNextWrite.set(!api.failNextWrite())">{{ api.failNextWrite() ? 'مفعّل · إلغاء المحاكاة' : 'تفعيل فشل الحفظ / الحذف' }}</button><span class="field-hint">اختبر بقاء القيم وإمكانية إعادة المحاولة.</span></div><label class="field">زمن الاستجابة التجريبي<select aria-label="زمن استجابة الخدمة" [value]="api.latency()" (change)="api.latency.set(+$any($event.target).value)"><option value="450">450 مللي ثانية</option><option value="1500">1.5 ثانية</option><option value="3000">3 ثوانٍ</option></select></label></section><section class="panel form-section danger-zone"><h2>إعادة بيئة التجربة</h2><p>استعد مجموعة البيانات الأصلية بعد تجارب الإضافة والتعديل والحذف.</p><button UI_OUTLINE type="button" [disabled]="!auth.isAdmin() || resetting()" (click)="reset()">{{ resetting() ? 'جارٍ الإعادة…' : 'إعادة البيانات التجريبية' }}</button></section></aside></div>
'''
    html=html.replace('FIELD_ORG',field(kind,'name','اسم الجهة','settingsForm'))
    html=html.replace('UI_DARK_SWITCH','<mat-slide-toggle aria-label="الوضع الداكن" [checked]="theme.dark()" (change)="theme.dark.set($event.checked)" />' if kind=='material' else '<hlm-switch aria-label="الوضع الداكن" [checked]="theme.dark()" (checkedChange)="theme.dark.set($event)" />')
    html=html.replace('UI_NOTIFY_SWITCH','<mat-slide-toggle aria-label="إشعارات المتابعة" [formField]="settingsForm.notifications" />' if kind=='material' else '<hlm-switch aria-label="إشعارات المتابعة" [formField]="settingsForm.notifications" />')
    write('test-'+kind,'src/app/features/settings.html',transform(html,kind))

def write_lab(kind):
    html=r'''
<div class="docs-page"><header class="docs-topbar"><a class="brand compact-brand" routerLink="/dashboard"><span class="brand-symbol"><app-icon name="building" /></span><strong>ديوان.</strong></a><span class="library-pill">{{ library.name }}</span><nav><a UI_GHOST routerLink="/guide" [queryParams]="{section:'signals'}">دليل Signal Forms</a><a UI_OUTLINE routerLink="/dashboard">لوحة التحكم</a></nav></header><main id="main" class="lab-page"><section class="page-heading"><div><h1>شاهد النموذج يفكّر معك.</h1><p>غيّر أي حقل. راقب النموذج وحالة التحقق فورًا؛ دون FormGroup أو subscriptions.</p></div><span class="library-pill">Signal Forms · Angular 22</span></section><div class="lab-toolbar"><button UI_OUTLINE type="button" [disabled]="labForm().submitting()" (click)="fill()">تعبئة برمجية</button><button UI_OUTLINE type="button" [disabled]="labForm().submitting()" (click)="reset()">إعادة النموذج</button><button UI_GHOST type="button" [disabled]="labForm().submitting()" [attr.aria-pressed]="locked()" (click)="locked.set(!locked())">{{ locked() ? 'إلغاء تعطيل النموذج' : 'تعطيل كل الحقول' }}</button><button UI_GHOST type="button" [disabled]="labForm().submitting()" [attr.aria-pressed]="fail()" (click)="fail.set(!fail())">{{ fail() ? 'فشل الخادم: مفعّل' : 'محاكاة خطأ خادم' }}</button></div><div class="lab-grid"><form class="panel form-section lab-form" novalidate (submit)="send($event)"><h2>نموذج تفاعلي حقيقي</h2><p>نفس المكونات والعقود المستخدمة في سجل المعاملات.</p>FIELD_NAME FIELD_EMAIL<div class="setting-row"><span>إشعارات بالبريد <small class="field-hint">تجعل البريد مطلوبًا عند التفعيل</small></span>UI_LAB_NOTIFY</div><div class="field"><label for="lab-agency">الجهة المسؤولة *</label><app-agency [formField]="labForm.agency" controlId="lab-agency" describedBy="lab-agency-errors" /><app-field-errors [field]="labForm.agency" errorId="lab-agency-errors" /></div><div class="field"><label>حقل مخصص: الأولوية</label><app-priority [formField]="labForm.priority" /><p class="field-hint">FormValueControl&lt;Priority&gt; مع value = model() وtouch.</p></div><div class="field"><label>اختيار أقسام متعددة</label><app-departments [formField]="labForm.departments" /></div><div class="field">UI_LAB_ACCEPT<app-field-errors [field]="labForm.accepted" /></div><button UI_PRIMARY type="submit" [disabled]="labForm().submitting() || locked()">@if (labForm().submitting()) { <span class="spinner"></span>جارٍ الإرسال… } @else { اختبار الإرسال }</button>@if (result()) { <div class="success-message" role="status">{{ result() }}</div> }</form><aside class="lab-inspectors"><section class="code-panel"><header><h2>القيم الحالية</h2><span>model()</span></header><pre dir="ltr">{{ model() | json }}</pre></section><section class="code-panel"><header><h2>حالة النموذج</h2><span>field state</span></header><pre dir="ltr">{{ state() | json }}</pre></section><div class="lab-explanation"><h3>ماذا تجرّب؟</h3><ol><li>أرسل النموذج فارغًا لرؤية touched والأخطاء.</li><li>فعّل الإشعارات ليصبح البريد مطلوبًا شرطيًا.</li><li>استخدم «تعبئة برمجية» وراقب المزامنة بالاتجاهين.</li><li>أرسل مرتين بسرعة: submit يمنع التنفيذ المتزامن.</li><li>فعّل فشل الخادم، ثم غيّر البريد وأعد المحاولة.</li><li>عطّل النموذج: تتبع الحقول المخصصة حالة disabled.</li></ol></div></aside></div></main></div>
'''
    html=html.replace('FIELD_NAME',field(kind,'name','الاسم الكامل','labForm','autocomplete="name"'))
    html=html.replace('FIELD_EMAIL',field(kind,'email','البريد الإلكتروني','labForm','type="email" autocomplete="email" dir="ltr"'))
    html=html.replace('UI_LAB_NOTIFY','<mat-slide-toggle aria-label="إشعارات بالبريد" [formField]="labForm.notify" />' if kind=='material' else '<hlm-switch aria-label="إشعارات بالبريد" [formField]="labForm.notify" />')
    html=html.replace('UI_LAB_ACCEPT','<mat-checkbox [formField]="labForm.accepted">أوافق على تجربة البيانات محليًا</mat-checkbox>' if kind=='material' else '<label class="check-label"><hlm-checkbox [formField]="labForm.accepted" />أوافق على تجربة البيانات محليًا</label>')
    html=html.replace('novalidate (submit)="send($event)"','[formRoot]="labForm"')
    write('test-'+kind,'src/app/features/lab.html',transform(html,kind))

def field(kind, name, label, tree='recordForm', extra='', tag='input', options='', hint=''):
    identity = f'{tree}-{name}'
    errors = f'<app-field-errors [field]="{tree}.{name}" errorId="{identity}-errors" />'
    if options:
        control = f'<mat-select [formField]="{tree}.{name}" id="{identity}" {extra}>{options}</mat-select>' if kind == 'material' else f'<hlm-native-select [formField]="{tree}.{name}" selectId="{identity}" {extra}>{options.replace("mat-option", "option")}</hlm-native-select>'
    else:
        control = f'<{tag} {"matInput" if kind == "material" else "hlmInput"} id="{identity}" [formField]="{tree}.{name}" aria-describedby="{identity}-errors" {extra}>'
        if tag != 'input': control += f'</{tag}>'
    if kind == 'material': return f'<mat-form-field appearance="outline"><mat-label>{label}</mat-label>{control}<mat-error>{errors}</mat-error>{f"<mat-hint>{hint}</mat-hint>" if hint else ""}</mat-form-field>'
    return f'<hlm-field class="field"><label hlmFieldLabel for="{identity}">{label}</label>{control}{errors}{f"<p class=\"field-hint\">{hint}</p>" if hint else ""}</hlm-field>'

def variant_files(kind):
    project = 'test-' + kind
    name = 'Angular Material' if kind == 'material' else 'Spartan UI'
    write(project, 'src/app/core/variant.ts', f"export const LIBRARY = {{ id: '{kind}', name: '{name}', short: '{'M' if kind == 'material' else 'S'}', port: {4200 if kind == 'material' else 4201}, otherPort: {4201 if kind == 'material' else 4200}, otherName: '{'Spartan UI' if kind == 'material' else 'Angular Material'}' }} as const;")
    if kind == 'material':
        ui = """
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
export const UI = [MatButtonModule, MatInputModule, MatFormFieldModule, MatSelectModule, MatCheckboxModule, MatSlideToggleModule, MatMenuModule, MatTooltipModule] as const;
"""
        user_menu = '<button matButton="text" [matMenuTriggerFor]="userMenu" class="user-button"><span class="user-content"><span class="avatar">{{ auth.user()?.name?.slice(0, 1) }}</span><span class="user-name">{{ auth.user()?.name }}<small>{{ auth.isAdmin() ? "مسؤول النظام" : "موظف معاملات" }}</small></span><app-icon name="down" /></span></button><mat-menu #userMenu="matMenu"><a mat-menu-item routerLink="/settings">إعدادات الجهة</a><a mat-menu-item routerLink="/guide">دليل المطور</a><button mat-menu-item (click)="auth.logout()">تسجيل الخروج</button></mat-menu>'
    else:
        ui = """
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmNativeSelectImports } from '@spartan-ng/helm/native-select';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmSwitchImports } from '@spartan-ng/helm/switch';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
export const UI = [HlmButtonImports, HlmInputImports, HlmFieldImports, HlmLabelImports, HlmNativeSelectImports, HlmCheckboxImports, HlmSwitchImports, HlmDropdownMenuImports] as const;
"""
        user_menu = '<button hlmBtn variant="ghost" [hlmDropdownMenuTrigger]="userMenu" class="user-button"><span class="avatar">{{ auth.user()?.name?.slice(0, 1) }}</span><span class="user-name">{{ auth.user()?.name }}<small>{{ auth.isAdmin() ? "مسؤول النظام" : "موظف معاملات" }}</small></span><app-icon name="down" /></button><ng-template #userMenu><div hlmDropdownMenu><a hlmDropdownMenuItem routerLink="/settings">إعدادات الجهة</a><a hlmDropdownMenuItem routerLink="/guide">دليل المطور</a><button hlmDropdownMenuItem (click)="auth.logout()">تسجيل الخروج</button></div></ng-template>'
    write(project, 'src/app/shared/ui.ts', ui)
    write(project, 'src/app/features/shell.html', transform(COMMON['src/app/features/shell.html'].replace('UI_USER_MENU', user_menu), kind))
    login_html = r'''
<main id="main" class="login-page">
  <section class="login-story"><a class="brand" routerLink="/login"><span class="brand-symbol"><app-icon name="building" /></span><strong>ديوان.</strong></a><div class="login-story-body"><h1>كل معاملة،<br>في مسارها الصحيح.</h1><p>مساحة موحّدة لاستقبال المعاملات، متابعة إجراءاتها، والوصول إلى القرار بثقة.</p><div class="login-dossier"><div><span class="mono">DW-2026-1064</span><span class="status" data-status="approved">معتمدة</span></div><h3>طلب اعتماد خطة عمل</h3><p>وزارة الإدارة المحلية · مديرية الخدمات</p><div class="dossier-steps"><span><app-icon name="check" />استلام</span><span><app-icon name="check" />تدقيق</span><span><app-icon name="check" />اعتماد</span></div></div></div><p class="login-footnote">نسختان. سيناريو واحد. مقارنة يمكن تجربتها.</p></section>
  <section class="login-form-area"><div class="login-form-wrap"><span class="library-pill">{{ library.name }} <span>Angular 22</span></span><h2>أهلًا بعودتك</h2><p class="muted">سجّل دخولك إلى مساحة معاملات الجهة.</p><form novalidate (submit)="onSubmit($event)" class="login-form">
    EMAIL_FIELD
    PASSWORD_FIELD
    <button UI_GHOST type="button" class="password-toggle" (click)="showPassword.update(v => !v)"><app-icon name="eye" />{{ showPassword() ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور' }}</button>
    @if (error()) { <div class="inline-error" role="alert"><app-icon name="alert" />{{ error() }}</div> }
    <button UI_PRIMARY type="submit" class="full-width" [disabled]="loginForm().submitting()">@if (loginForm().submitting()) { <span class="spinner"></span>جارٍ تسجيل الدخول… } @else { دخول إلى لوحة التحكم }</button>
  </form><div class="demo-accounts"><h3>جرّب أحد الدورين</h3><div><button UI_OUTLINE type="button" [disabled]="loginForm().submitting()" (click)="useAccount('admin')"><app-icon name="shield" />حساب المسؤول</button><button UI_OUTLINE type="button" [disabled]="loginForm().submitting()" (click)="useAccount('staff')">حساب الموظف</button></div><p>كلمة المرور: <code dir="ltr">Diwan2026!</code><br>الموظف يضيف ويعدّل؛ الحذف والإعادة للمسؤول.</p></div><p class="demo-note"><app-icon name="lock" />دخول تجريبي داخل المتصفح؛ لا يُرسل بريدك أو كلمة المرور إلى خادم.</p><a class="text-link" routerLink="/guide">استكشف دليل المكتبة والمقارنة بدون تسجيل دخول</a></div></section>
</main>
'''
    login_html = login_html.replace('EMAIL_FIELD', field(kind, 'email', 'البريد الإلكتروني', 'loginForm', 'type="email" autocomplete="username" dir="ltr"'))
    login_html = login_html.replace('PASSWORD_FIELD', field(kind, 'password', 'كلمة المرور', 'loginForm', '[type]="showPassword() ? \'text\' : \'password\'" autocomplete="current-password" dir="ltr"'))
    write(project, 'src/app/features/login.html', transform(login_html,kind))
    write_dialogs(kind)
    write_table(kind)
    write_editor(kind)
    write_settings(kind)
    write_lab(kind)
    from guide_content import build
    write(project,'src/app/features/guide-data.ts',build(kind,ROOT))
    style=(ROOT/'scripts/styles.css').read_text(encoding='utf-8')
    # Keep task-critical labels >=14px and secondary metadata around 13px.
    import re
    sizes={'.6rem':'.75rem','.65rem':'.78rem','.66rem':'.78rem','.68rem':'.78rem','.7rem':'.8125rem','.72rem':'.8125rem','.73rem':'.8125rem','.74rem':'.875rem','.75rem':'.8125rem','.77rem':'.8125rem','.78rem':'.875rem','.79rem':'.8125rem','.8rem':'.875rem','.83rem':'.875rem'}
    style=re.sub(r'font-size:\s*(\.[\d]+rem)',lambda m:'font-size: '+sizes.get(m.group(1),m.group(1)),style)
    if kind=='spartan':
        style='@import "tailwindcss" source("./app");\n@import "@spartan-ng/brain/hlm-tailwind-preset.css";\n'+style
        config=COMMON['src/app/app.config.ts'].replace("import { routes }", "import { provideSpartanHlm } from '@spartan-ng/helm/utils';\nimport { routes }").replace('provideBrowserGlobalErrorListeners(),','provideSpartanHlm(), provideBrowserGlobalErrorListeners(),')
        write(project,'src/app/app.config.ts',config)
    else:
        write(project,'src/material-theme.scss',"""@use '@angular/material' as mat;
html { @include mat.theme((color: (primary: mat.$azure-palette, tertiary: mat.$green-palette), typography: ('Noto Sans Arabic Variable', sans-serif), density: 0)); }
""")
        config_path=ROOT/project/'angular.json'
        config=json.loads(config_path.read_text(encoding='utf-8-sig'))
        config['projects'][project]['architect']['build']['options']['styles']=['src/material-theme.scss','src/styles.css']
        config_path.write_text(json.dumps(config,indent=2),encoding='utf-8')
    write(project,'src/styles.css',style)
    write(project,'src/index.html',f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ديوان · {name}</title><base href="/"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="لوحة معاملات عربية ومقارنة عملية بين Material وSpartan مع Signal Forms."><meta name="theme-color" content="#142c38"><link rel="icon" type="image/svg+xml" href="favicon.svg"></head><body><app-root></app-root></body></html>''')
    write(project,'public/favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#142c38"/><path d="M10 31V11l10-4 10 4v20M7 31h26M16 15h1m6 0h1m-8 6h1m6 0h1m-8 10v-6h8v6" fill="none" stroke="#a0ddca" stroke-width="2"/></svg>')

def write_dialogs(kind):
    text = COMMON['src/app/shared/dialogs.ts']
    if kind == 'material':
        replacements = {
          'UI_DIALOG_IMPORTS': "import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';",
          'UI_DIALOG_COMPONENT_IMPORTS': 'MatDialogModule', 'UI_DIALOG_TITLE': 'mat-dialog-title', 'UI_DIALOG_DESCRIPTION': 'mat-dialog-content',
          'UI_DIALOG_INJECTION': 'readonly data = inject<DialogData>(MAT_DIALOG_DATA); readonly ref = inject(MatDialogRef<ConfirmDialog, boolean>);',
          'UI_DIALOG_SERVICE': "private readonly dialogs = inject(MatDialog);\n  async confirm(data: DialogData): Promise<boolean> { const ref = this.dialogs.open(ConfirmDialog, { data, width: data.record ? '640px' : '460px', maxWidth: 'calc(100vw - 32px)', direction: 'rtl', autoFocus: '[data-cancel]', restoreFocus: true }); return !!await firstValueFrom(ref.afterClosed()); }"
        }
    else:
        replacements = {
          'UI_DIALOG_IMPORTS': "import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';\nimport { HlmDialogImports, HlmDialogService } from '@spartan-ng/helm/dialog';",
          'UI_DIALOG_COMPONENT_IMPORTS': 'HlmDialogImports', 'UI_DIALOG_TITLE': 'hlmDialogTitle', 'UI_DIALOG_DESCRIPTION': 'hlmDialogDescription',
          'UI_DIALOG_INJECTION': 'readonly data = injectBrnDialogContext<DialogData>(); readonly ref = inject(BrnDialogRef<boolean>);',
          'UI_DIALOG_SERVICE': "private readonly dialogs = inject(HlmDialogService);\n  async confirm(data: DialogData): Promise<boolean> { const ref = this.dialogs.open<boolean, DialogData>(ConfirmDialog, { context: data, showCloseButton: false, contentClass: data.record ? 'diwan-dialog wide' : 'diwan-dialog', direction: 'rtl', autoFocus: '[data-cancel]', restoreFocus: true }); return !!await firstValueFrom(ref.closed$); }"
        }
    for a,b in replacements.items(): text=text.replace(a,b)
    write('test-'+kind, 'src/app/shared/dialogs.ts', transform(text,kind))

def write_table(kind):
    props = r'''
  readonly rows = input<CaseRecord[]>([]); readonly selected = input<string[]>([]); readonly showSelection = input(true);
  readonly compact = input(false); readonly canDelete = input(false); readonly busy = input(false); readonly sort = input('createdAt'); readonly direction = input<'asc' | 'desc'>('desc');
  readonly toggle = output<string>(); readonly selectPage = output<void>(); readonly details = output<CaseRecord>(); readonly remove = output<CaseRecord>(); readonly sortChange = output<{active: string; direction: string}>();
  readonly allSelected = computed(() => this.rows().length > 0 && this.rows().every(r => this.selected().includes(r.id)));
  readonly someSelected = computed(() => this.rows().some(r => this.selected().includes(r.id)) && !this.allSelected());
  readonly priorities = PRIORITY_LABELS;
  priorityLabel(priority: keyof typeof PRIORITY_LABELS): string { return PRIORITY_LABELS[priority]; }
'''
    if kind == 'material':
        code = r'''
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { CaseRecord, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui'; import { Icon } from './icon'; import { StatusBadge } from './status';
@Component({ selector: 'app-record-table', imports: [UI, Icon, StatusBadge, DatePipe, RouterLink, MatTableModule, MatSortModule], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './record-table.html' })
export class RecordTable { PROPS
  readonly columns = computed(() => [...(this.showSelection() ? ['selection'] : []), 'reference', 'agency', ...(this.compact() ? [] : ['applicant','priority','dueDate']), 'status', 'actions']);
}
'''
        html = r'''
<div class="table-scroll"><table mat-table [dataSource]="rows()" matSort [matSortDisabled]="compact()" [matSortActive]="sort()" [matSortDirection]="direction()" matSortDisableClear (matSortChange)="sortChange.emit($event)" class="data-table" aria-label="جدول المعاملات">
<ng-container matColumnDef="selection"><th mat-header-cell *matHeaderCellDef class="check-cell"><mat-checkbox aria-label="تحديد معاملات الصفحة الحالية" [checked]="allSelected()" [indeterminate]="someSelected()" [disabled]="busy()" (change)="selectPage.emit()" /></th><td mat-cell *matCellDef="let row" class="check-cell"><mat-checkbox [attr.aria-label]="'تحديد ' + row.reference" [checked]="selected().includes(row.id)" [disabled]="busy()" (change)="toggle.emit(row.id)" /></td></ng-container>
<ng-container matColumnDef="reference"><th mat-header-cell *matHeaderCellDef mat-sort-header="reference">المعاملة</th><td mat-cell *matCellDef="let row"><button class="record-title" type="button" (click)="details.emit(row)">{{ row.title }}</button><span class="table-meta mono">{{ row.reference }}@if (row.confidential) { <app-icon name="lock" /> }</span></td></ng-container>
<ng-container matColumnDef="agency"><th mat-header-cell *matHeaderCellDef mat-sort-header="agency">الجهة</th><td mat-cell *matCellDef="let row"><span class="agency-cell">{{ row.agency }}</span></td></ng-container>
<ng-container matColumnDef="applicant"><th mat-header-cell *matHeaderCellDef mat-sort-header="applicant">مقدّم الطلب</th><td mat-cell *matCellDef="let row">{{ row.applicant }}</td></ng-container>
<ng-container matColumnDef="priority"><th mat-header-cell *matHeaderCellDef mat-sort-header="priority">الأولوية</th><td mat-cell *matCellDef="let row"><span class="priority-text" [attr.data-priority]="row.priority">{{ priorityLabel(row.priority) }}</span></td></ng-container>
<ng-container matColumnDef="dueDate"><th mat-header-cell *matHeaderCellDef mat-sort-header="dueDate">الاستحقاق</th><td mat-cell *matCellDef="let row"><span class="date-cell">{{ row.dueDate | date:'MM/dd/yyyy' }}</span></td></ng-container>
<ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef mat-sort-header="status">الحالة</th><td mat-cell *matCellDef="let row"><app-status [value]="row.status" /></td></ng-container>
<ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef><span class="sr-only">الإجراءات</span></th><td mat-cell *matCellDef="let row"><button matButton="text" [matMenuTriggerFor]="rowMenu" [attr.aria-label]="'إجراءات ' + row.reference" [disabled]="busy()"><app-icon name="down" /></button><mat-menu #rowMenu="matMenu"><button mat-menu-item (click)="details.emit(row)">عرض التفاصيل</button><a mat-menu-item [routerLink]="['/transactions',row.id,'edit']">تعديل المعاملة</a>@if (canDelete()) { <button mat-menu-item class="text-danger" (click)="remove.emit(row)">حذف المعاملة</button> }</mat-menu></td></ng-container>
<tr mat-header-row *matHeaderRowDef="columns()"></tr><tr mat-row *matRowDef="let row; columns: columns()" [class.row-selected]="selected().includes(row.id)"></tr>
</table></div>
'''
    else:
        code = r'''
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common'; import { RouterLink } from '@angular/router';
import { createAngularTable, getCoreRowModel, ColumnDef } from '@tanstack/angular-table';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { CaseRecord, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui'; import { Icon } from './icon'; import { StatusBadge } from './status';
@Component({ selector: 'app-record-table', imports: [UI, Icon, StatusBadge, DatePipe, RouterLink, HlmTableImports], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './record-table.html' })
export class RecordTable { PROPS
  readonly columns = computed<ColumnDef<CaseRecord>[]>(() => [...(this.showSelection() ? [{id:'selection'}] : []), {accessorKey:'reference'}, {accessorKey:'agency'}, ...(this.compact() ? [] : [{accessorKey:'applicant'},{accessorKey:'priority'},{accessorKey:'dueDate'}]), {accessorKey:'status'}, {id:'actions'}]);
  readonly table = createAngularTable(() => ({ data: this.rows(), columns: this.columns(), getCoreRowModel: getCoreRowModel(), getRowId: row => row.id, manualSorting: true, manualPagination: true, manualFiltering: true, state: { sorting: [{ id: this.sort(), desc: this.direction()==='desc' }] } }));
  readonly headings: Record<string,string> = { reference:'المعاملة', agency:'الجهة', applicant:'مقدّم الطلب', priority:'الأولوية', dueDate:'الاستحقاق', status:'الحالة' };
  changeSort(id: string): void { this.sortChange.emit({ active:id, direction: this.sort() === id && this.direction() === 'asc' ? 'desc' : 'asc' }); }
}
'''
        html = r'''
<div hlmTableContainer class="table-scroll"><table hlmTable class="data-table" aria-label="جدول المعاملات"><thead hlmTHead>@for (group of table.getHeaderGroups(); track group.id) { <tr hlmTr>@for (header of group.headers; track header.id) { <th hlmTh [attr.aria-sort]="sort() === header.column.id ? direction() === 'asc' ? 'ascending' : 'descending' : null">@switch (header.column.id) { @case ('selection') { <hlm-checkbox aria-label="تحديد معاملات الصفحة الحالية" [checked]="allSelected()" [indeterminate]="someSelected()" [disabled]="busy()" (checkedChange)="selectPage.emit()" /> } @case ('actions') { <span class="sr-only">الإجراءات</span> } @default { <button type="button" class="sort-button" (click)="changeSort(header.column.id)">{{ headings[header.column.id] }}@if (sort() === header.column.id) { <app-icon name="down" [class.flip-vertical]="direction() === 'asc'" /> }</button> } }</th> }</tr> }</thead><tbody hlmTBody>@for (row of table.getRowModel().rows; track row.id) { <tr hlmTr [class.row-selected]="selected().includes(row.original.id)">@for (cell of row.getVisibleCells(); track cell.id) { <td hlmTd>@switch (cell.column.id) {
@case ('selection') { <hlm-checkbox [aria-label]="'تحديد ' + row.original.reference" [checked]="selected().includes(row.original.id)" [disabled]="busy()" (checkedChange)="toggle.emit(row.original.id)" /> }
@case ('reference') { <button type="button" class="record-title" (click)="details.emit(row.original)">{{ row.original.title }}</button><span class="table-meta mono">{{ row.original.reference }}@if (row.original.confidential) { <app-icon name="lock" /> }</span> }
@case ('agency') { <span class="agency-cell">{{ row.original.agency }}</span> }
@case ('applicant') { {{ row.original.applicant }} }
@case ('priority') { <span class="priority-text" [attr.data-priority]="row.original.priority">{{ priorities[row.original.priority] }}</span> }
@case ('dueDate') { <span class="date-cell">{{ row.original.dueDate | date:'MM/dd/yyyy' }}</span> }
@case ('status') { <app-status [value]="row.original.status" /> }
@case ('actions') { <button hlmBtn variant="ghost" [hlmDropdownMenuTrigger]="rowMenu" [disabled]="busy()" [attr.aria-label]="'إجراءات ' + row.original.reference"><app-icon name="down" /></button><ng-template #rowMenu><div hlmDropdownMenu><button hlmDropdownMenuItem (click)="details.emit(row.original)">عرض التفاصيل</button><a hlmDropdownMenuItem [routerLink]="['/transactions',row.original.id,'edit']">تعديل المعاملة</a>@if (canDelete()) { <button hlmDropdownMenuItem class="text-danger" (click)="remove.emit(row.original)">حذف المعاملة</button> }</div></ng-template> }
}</td> }</tr> }</tbody></table></div>
'''
    if kind=='spartan':
        html=html.replace('@default { <button type="button" class="sort-button"','@default { @if (compact()) { {{ headings[header.column.id] }} } @else { <button type="button" class="sort-button"').replace('</button> } }</th>','</button> } } }</th>')
    write('test-'+kind,'src/app/shared/record-table.ts',code.replace('PROPS',props))
    write('test-'+kind,'src/app/shared/record-table.html',transform(html,kind))

if __name__ == '__main__': flush()
