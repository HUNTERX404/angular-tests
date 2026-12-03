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
    return u && (u.role === 'admin' || u.role === 'staff') && typeof u.email === 'string'
      ? u
      : null;
  }
  async login(email: string, password: string): Promise<boolean> {
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (
      password !== DEMO_PASSWORD ||
      !['admin@diwan.demo', 'staff@diwan.demo'].includes(email.toLowerCase())
    )
      return false;
    const admin = email.toLowerCase().startsWith('admin');
    const user: User = {
      email: email.toLowerCase(),
      name: admin ? 'نور السمان' : 'سارة الأحمد',
      role: admin ? 'admin' : 'staff',
    };
    this.user.set(user);
    this.storage.write('session', user);
    return true;
  }
  logout(): void {
    this.user.set(null);
    this.storage.remove('session');
    void this.router.navigateByUrl('/login');
  }
}
export const authGuard: CanActivateFn = (_, state) =>
  inject(AuthService).user()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
export interface PendingChanges {
  canLeave(): boolean | Promise<boolean>;
}
export const pendingChangesGuard: CanDeactivateFn<PendingChanges> = (component) =>
  component.canLeave();
