import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { NoticeService } from './shared/notifications';
describe('Application shell', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
  });
  it('creates a zoneless RTL application and accessible live notifications', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
    TestBed.inject(NoticeService).show('تم الحفظ');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-live="polite"]').textContent).toContain(
      'تم الحفظ',
    );
    TestBed.inject(NoticeService).message.set('');
  });
});
