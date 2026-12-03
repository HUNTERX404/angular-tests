import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, required, email, minLength, submit } from '@angular/forms/signals';
import { AuthService, DEMO_PASSWORD } from '../core/auth';
import { LIBRARY } from '../core/variant';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
import { FieldErrors } from '../shared/field-errors';
@Component({
  selector: 'app-login',
  imports: [FormField, RouterLink, UI, Icon, FieldErrors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.html',
})
export class LoginPage {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly library = LIBRARY;
  readonly showPassword = signal(false);
  readonly error = signal('');
  readonly model = signal({ email: 'admin@diwan.demo', password: DEMO_PASSWORD });
  readonly loginForm = form(this.model, (p) => {
    required(p.email, { message: 'أدخل البريد الإلكتروني.' });
    email(p.email, { message: 'أدخل بريدًا إلكترونيًا صحيحًا.' });
    required(p.password, { message: 'أدخل كلمة المرور.' });
    minLength(p.password, 8, { message: 'كلمة المرور 8 أحرف على الأقل.' });
  });
  useAccount(role: 'admin' | 'staff'): void {
    this.loginForm().reset({ email: `${role}@diwan.demo`, password: DEMO_PASSWORD });
    this.error.set('');
  }
  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.error.set('');
    await submit(this.loginForm, {
      action: async () => {
        const { email, password } = this.model();
        if (!(await this.auth.login(email, password))) {
          this.error.set('البريد أو كلمة المرور غير صحيحين. استخدم أحد الحسابين التجريبيين.');
          return { kind: 'server', message: 'بيانات الدخول غير صحيحة.' };
        }
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        await this.router.navigateByUrl(
          returnUrl?.startsWith('/') &&
            !returnUrl.startsWith('//') &&
            !returnUrl.startsWith('/login')
            ? returnUrl
            : '/dashboard',
        );
        return undefined;
      },
    });
  }
}
