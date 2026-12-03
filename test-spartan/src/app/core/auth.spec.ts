import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService, DEMO_PASSWORD, authGuard } from './auth';
describe('Demo authentication', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });
  it('rejects bad credentials and establishes the correct demo role', async () => {
    const auth = TestBed.inject(AuthService);
    expect(await auth.login('admin@diwan.demo', 'incorrect')).toBe(false);
    expect(auth.user()).toBeNull();
    expect(await auth.login('staff@diwan.demo', DEMO_PASSWORD)).toBe(true);
    expect(auth.isAdmin()).toBe(false);
    expect(auth.user()?.role).toBe('staff');
  });
  it('redirects anonymous navigation to login with a return URL', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/transactions' } as never),
    );
    expect(TestBed.inject(Router).serializeUrl(result as never)).toContain(
      '/login?returnUrl=%2Ftransactions',
    );
  });
});
