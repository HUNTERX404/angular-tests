import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  FormField,
  FormRoot,
  form,
  required,
  email,
  minLength,
  validate,
  disabled,
  ValidationError,
} from '@angular/forms/signals';
import { LIBRARY } from '../core/variant';
import { Priority } from '../core/models';
import { PriorityControl } from '../shared/priority-control';
import { AgencyControl } from '../shared/agency-control';
import { DepartmentsControl } from '../shared/departments-control';
import { FieldErrors } from '../shared/field-errors';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
const initial = () => ({
  name: '',
  email: '',
  agency: '',
  priority: 'normal' as Priority,
  departments: [] as string[],
  notify: false,
  accepted: false,
});
@Component({
  selector: 'app-lab',
  imports: [
    RouterLink,
    JsonPipe,
    FormField,
    FormRoot,
    UI,
    Icon,
    FieldErrors,
    PriorityControl,
    AgencyControl,
    DepartmentsControl,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lab.html',
})
export class LabPage {
  readonly library = LIBRARY;
  readonly model = signal(initial());
  readonly locked = signal(false);
  readonly fail = signal(false);
  readonly result = signal('');
  readonly labForm = form(
    this.model,
    (p) => {
      required(p.name, { message: 'أدخل اسمًا قبل الإرسال.' });
      minLength(p.name, 3, { message: 'الاسم 3 أحرف على الأقل.' });
      email(p.email, { message: 'صيغة البريد غير صحيحة.' });
      validate(p.email, ({ value, valueOf }) =>
        valueOf(p.notify) && !value()
          ? { kind: 'required', message: 'البريد مطلوب عند تفعيل الإشعارات.' }
          : null,
      );
      required(p.agency, { message: 'اختر جهة من نتائج البحث.' });
      required(p.accepted, { message: 'الموافقة مطلوبة.' });
      disabled(p, () => this.locked());
    },
    {
      submission: {
        action: async (): Promise<ValidationError.WithOptionalFieldTree | undefined> => {
          this.result.set('');
          await new Promise((resolve) => setTimeout(resolve, 1200));
          if (this.fail())
            return {
              fieldTree: this.labForm.email,
              kind: 'server',
              message: 'الخادم التجريبي رفض هذا البريد. غيّر البريد وأوقف محاكاة الفشل.',
            };
          this.result.set('نجح الإرسال. لا يوجد طلب شبكة؛ هذه محاكاة تعليمية لمدة 1.2 ثانية.');
          return undefined;
        },
      },
    },
  );
  readonly state = computed(() => ({
    valid: this.labForm().valid(),
    dirty: this.labForm().dirty(),
    touched: this.labForm().touched(),
    submitting: this.labForm().submitting(),
    disabled: this.labForm().disabled(),
    errors: this.labForm()
      .errorSummary()
      .map((e) => ({ kind: e.kind, message: e.message })),
  }));
  reset(): void {
    this.locked.set(false);
    this.labForm().reset(initial());
    this.result.set('');
  }
  fill(): void {
    this.model.set({
      name: 'نور السمان',
      email: 'nour@example.com',
      agency: 'وزارة الإدارة المحلية',
      priority: 'urgent',
      departments: ['التدقيق', 'المتابعة'],
      notify: true,
      accepted: true,
    });
    this.result.set('تغيّر النموذج برمجيًا؛ لاحظ تحديث الحقول دون subscriptions.');
  }
}
