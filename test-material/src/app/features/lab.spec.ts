import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { submit } from '@angular/forms/signals';
import { LabPage } from './lab';
describe('Signal Forms integration with the installed UI library', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [LabPage], providers: [provideRouter([])] });
  });
  it('requires email only when notifications are enabled', () => {
    const c = TestBed.createComponent(LabPage).componentInstance;
    c.fill();
    c.model.update((v) => ({ ...v, email: '', notify: false }));
    expect(c.labForm.email().valid()).toBe(true);
    c.model.update((v) => ({ ...v, notify: true }));
    expect(
      c.labForm
        .email()
        .errors()
        .some((e) => e.kind === 'required'),
    ).toBe(true);
  });
  it('marks empty fields touched on submit and blocks the action', async () => {
    const c = TestBed.createComponent(LabPage).componentInstance;
    const action = vi.fn();
    await submit(c.labForm, { action });
    expect(action).not.toHaveBeenCalled();
    expect(c.labForm.name().touched()).toBe(true);
  });
  it('syncs model values into custom controls and UI clicks back into the model', async () => {
    const fixture = TestBed.createComponent(LabPage);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    c.fill();
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector<HTMLInputElement>('#labForm-name')!.value).toBe('نور السمان');
    const critical = Array.from(
      host.querySelectorAll<HTMLButtonElement>('app-priority button'),
    ).find((b) => b.textContent?.trim() === 'عاجلة جدًا')!;
    critical.click();
    fixture.detectChanges();
    expect(c.model().priority).toBe('critical');
    expect(c.labForm.priority().dirty()).toBe(true);
  });
  it('propagates disabled state into custom controls and resets state', async () => {
    const fixture = TestBed.createComponent(LabPage);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    c.fill();
    c.locked.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(c.labForm.priority().disabled()).toBe(true);
    expect(
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
          'app-priority button',
        ),
      ).every((b) => b.disabled),
    ).toBe(true);
    c.reset();
    fixture.detectChanges();
    expect(c.labForm().touched()).toBe(false);
    expect(c.labForm().dirty()).toBe(false);
    expect(c.model().name).toBe('');
  });
  it('prevents concurrent submit actions and exposes submitting', async () => {
    const c = TestBed.createComponent(LabPage).componentInstance;
    c.fill();
    let resolve!: () => void;
    const deferred = new Promise<void>((r) => (resolve = r));
    const action = vi.fn(async () => {
      await deferred;
    });
    const first = submit(c.labForm, { action });
    expect(c.labForm().submitting()).toBe(true);
    await submit(c.labForm, { action });
    expect(action).toHaveBeenCalledTimes(1);
    resolve();
    await first;
    expect(c.labForm().submitting()).toBe(false);
  });
  it('places a server error on a field and retains all entered values', async () => {
    const c = TestBed.createComponent(LabPage).componentInstance;
    c.fill();
    const original = c.model();
    await submit(c.labForm, {
      action: async () => ({ fieldTree: c.labForm.email, kind: 'server', message: 'Rejected' }),
    });
    expect(
      c.labForm
        .email()
        .errors()
        .some((e) => e.kind === 'server'),
    ).toBe(true);
    expect(c.model()).toEqual(original);
  });
  it('submits the real DOM form through FormRoot and its configured action', async () => {
    const fixture = TestBed.createComponent(LabPage);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    c.fill();
    fixture.detectChanges();
    const event = new Event('submit', { bubbles: true, cancelable: true });
    (fixture.nativeElement as HTMLElement).querySelector('form')!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(c.labForm().submitting()).toBe(true);
    await vi.waitFor(() => expect(c.result()).toContain('نجح الإرسال'), { timeout: 2500 });
    expect(c.labForm().submitting()).toBe(false);
  });
});
