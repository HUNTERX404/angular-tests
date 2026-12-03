import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoApi, filterRecords } from './demo-api';
import { AuthService } from './auth';
import { DEFAULT_QUERY, EMPTY_DRAFT, RecordDraft } from './models';
import { seedRecords } from './seed';
describe('Demo data contract', () => {
  let api: DemoApi;
  let auth: AuthService;
  const draft = (): RecordDraft => ({
    ...EMPTY_DRAFT,
    reference: 'DW-TEST-9000',
    title: 'طلب اختبار جديد',
    applicant: 'مستخدم اختبار',
    email: 'test@example.com',
    agency: 'وزارة الصحة',
    dueDate: '2026-12-20',
    departments: ['التدقيق'],
  });
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    auth = TestBed.inject(AuthService);
    auth.user.set({ name: 'Tester', email: 'admin@diwan.demo', role: 'admin' });
    api = TestBed.inject(DemoApi);
    api.latency.set(0);
  });
  it('applies search and filters before server-style pagination', () => {
    const result = filterRecords(seedRecords(), {
      ...DEFAULT_QUERY,
      search: 'وزارة',
      status: 'review',
      size: 3,
    });
    expect(result.items).toHaveLength(3);
    expect(result.total).toBeGreaterThan(3);
    expect(result.items.every((r) => r.status === 'review' && r.agency.includes('وزارة'))).toBe(
      true,
    );
  });
  it('returns distinct stable IDs across pages', async () => {
    const first = await api.list(DEFAULT_QUERY);
    const next = await api.list({ ...DEFAULT_QUERY, page: 1 });
    expect(first.total).toBe(64);
    expect(next.items.some((r) => first.items.some((a) => a.id === r.id))).toBe(false);
  });
  it('creates, updates without duplicating, and records an audit event', async () => {
    const created = await api.save(draft());
    expect(api.records()).toHaveLength(65);
    expect(created.id).toBeTruthy();
    await api.save({ ...draft(), title: 'عنوان بعد التعديل' }, created.id);
    expect(api.records()).toHaveLength(65);
    expect(api.records().find((r) => r.id === created.id)?.title).toBe('عنوان بعد التعديل');
    expect(api.events()[0].action).toBe('تعديل معاملة');
  });
  it('rejects duplicate references as a field error without mutating data', async () => {
    await expect(api.save({ ...draft(), reference: 'DW-2026-1064' })).rejects.toMatchObject({
      field: 'reference',
    });
    expect(api.records()).toHaveLength(64);
  });
  it('fails the next write once and retains data for retry', async () => {
    api.failNextWrite.set(true);
    await expect(api.save(draft())).rejects.toThrow('فشل الحفظ');
    expect(api.records()).toHaveLength(64);
    await api.save(draft());
    expect(api.records()).toHaveLength(65);
  });
  it('enforces delete permissions inside the service', async () => {
    auth.user.set({ name: 'Staff', email: 'staff@diwan.demo', role: 'staff' });
    await expect(api.delete(['case-1'])).rejects.toThrow('للمسؤول');
    expect(api.records()).toHaveLength(64);
  });
  it('deletes only selected stable IDs from different pages', async () => {
    await api.delete(['case-1', 'case-20']);
    expect(api.records()).toHaveLength(62);
    expect(api.records().some((r) => ['case-1', 'case-20'].includes(r.id))).toBe(false);
  });
  it('honors request cancellation rather than returning stale data', async () => {
    api.latency.set(300);
    const controller = new AbortController();
    const request = api.list(DEFAULT_QUERY, controller.signal);
    controller.abort();
    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
  });
  it('reports one read failure and succeeds on retry', async () => {
    api.failNextRead.set(true);
    await expect(api.list(DEFAULT_QUERY)).rejects.toThrow('تعذر جلب');
    expect((await api.list(DEFAULT_QUERY)).total).toBe(64);
  });
  it('restores persisted mutations in a fresh service instance', async () => {
    await api.save(draft());
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    expect(TestBed.inject(DemoApi).records()).toHaveLength(65);
  });
});
