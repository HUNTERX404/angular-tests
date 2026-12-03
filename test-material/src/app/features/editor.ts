import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import {
  FormField,
  form,
  required,
  email,
  minLength,
  maxLength,
  pattern,
  submit,
} from '@angular/forms/signals';
import { DemoApi, ApiError } from '../core/demo-api';
import { EMPTY_DRAFT, RecordDraft, STATUS_LABELS } from '../core/models';
import { DialogService } from '../shared/dialogs';
import { NoticeService } from '../shared/notifications';
import { FieldErrors } from '../shared/field-errors';
import { AgencyControl } from '../shared/agency-control';
import { DepartmentsControl } from '../shared/departments-control';
import { PriorityControl } from '../shared/priority-control';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
@Component({
  selector: 'app-editor',
  imports: [
    RouterLink,
    FormField,
    UI,
    Icon,
    FieldErrors,
    PriorityControl,
    AgencyControl,
    DepartmentsControl,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './editor.html',
})
export class EditorPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly api = inject(DemoApi);
  private readonly dialogs = inject(DialogService);
  private readonly notice = inject(NoticeService);
  readonly id = this.route.snapshot.paramMap.get('id');
  readonly existing = this.api.records().find((r) => r.id === this.id);
  readonly missing = !!this.id && !this.existing;
  readonly saved = signal(false);
  readonly error = signal('');
  readonly attempted = signal(false);
  readonly model = signal<RecordDraft>(
    this.existing
      ? { ...this.existing, departments: [...this.existing.departments] }
      : {
          ...EMPTY_DRAFT,
          departments: [],
          reference: `DW-2026-${Math.max(1064, ...this.api.records().map((r) => Number(r.reference.split('-').at(-1)) || 0)) + 1}`,
        },
  );
  readonly recordForm = form(this.model, (p) => {
    required(p.reference, { message: 'أدخل الرقم المرجعي.' });
    pattern(p.reference, /^[A-Za-z0-9-]{4,30}$/, {
      message: 'استخدم 4–30 حرفًا إنجليزيًا أو رقمًا أو شرطة.',
    });
    required(p.title, { message: 'أدخل عنوان المعاملة.' });
    minLength(p.title, 5, { message: 'العنوان 5 أحرف على الأقل.' });
    maxLength(p.title, 120, { message: 'العنوان 120 حرفًا كحد أقصى.' });
    required(p.applicant, { message: 'أدخل اسم مقدّم الطلب.' });
    minLength(p.applicant, 3, { message: 'الاسم 3 أحرف على الأقل.' });
    required(p.email, { message: 'أدخل بريد التواصل.' });
    email(p.email, { message: 'أدخل بريدًا إلكترونيًا صحيحًا.' });
    required(p.agency, { message: 'اختر جهة من نتائج البحث.' });
    required(p.dueDate, { message: 'حدد تاريخ الاستحقاق.' });
    required(p.departments, { message: 'اختر قسمًا واحدًا على الأقل.' });
    maxLength(p.notes, 1000, { message: 'الملاحظات 1000 حرف كحد أقصى.' });
  });
  readonly summary = computed(() =>
    this.recordForm()
      .errorSummary()
      .map((e) => e.message)
      .filter(Boolean),
  );
  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.error.set('');
    this.attempted.set(true);
    await submit(this.recordForm, {
      action: async () => {
        try {
          await this.api.save(this.model(), this.id ?? undefined);
          this.saved.set(true);
          this.notice.show(this.id ? 'تم حفظ تعديلات المعاملة.' : 'تمت إضافة المعاملة بنجاح.');
          await this.router.navigateByUrl('/transactions');
          return undefined;
        } catch (error) {
          const e = error as ApiError;
          this.error.set(e.message);
          return {
            fieldTree: e.field === 'reference' ? this.recordForm.reference : this.recordForm,
            kind: 'server',
            message: e.message,
          };
        }
      },
    });
  }
  canLeave(): boolean | Promise<boolean> {
    return this.saved() || !this.recordForm().dirty()
      ? true
      : this.dialogs.confirm({
          title: 'مغادرة بدون حفظ؟',
          description: 'لديك تغييرات لم تُحفظ. يمكنك إلغاء المغادرة للمتابعة.',
          confirm: 'مغادرة بدون حفظ',
          danger: true,
        });
  }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent): void {
    if (this.recordForm().dirty() && !this.saved()) event.preventDefault();
  }
}
