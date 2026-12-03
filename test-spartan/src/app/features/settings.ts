import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, required, minLength, submit } from '@angular/forms/signals';
import { ThemeService, THEMES } from '../core/theme';
import { AuthService } from '../core/auth';
import { DemoApi } from '../core/demo-api';
import { StorageService } from '../core/storage';
import { LIBRARY } from '../core/variant';
import { DialogService } from '../shared/dialogs';
import { NoticeService } from '../shared/notifications';
import { FieldErrors } from '../shared/field-errors';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
@Component({
  selector: 'app-settings',
  imports: [FormField, UI, Icon, FieldErrors],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings.html',
})
export class SettingsPage {
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  readonly api = inject(DemoApi);
  readonly storage = inject(StorageService);
  private readonly dialogs = inject(DialogService);
  private readonly notice = inject(NoticeService);
  readonly library = LIBRARY;
  readonly themes = THEMES;
  readonly resetting = signal(false);
  readonly model = signal({ ...this.theme.organization() });
  readonly settingsForm = form(this.model, (p) => {
    required(p.name, { message: 'أدخل اسم الجهة.' });
    minLength(p.name, 3, { message: 'اسم الجهة 3 أحرف على الأقل.' });
  });
  async save(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.settingsForm, {
      action: async () => {
        if (!this.auth.isAdmin()) {
          this.notice.show('حفظ إعدادات الجهة متاح للمسؤول فقط.', true);
          return { kind: 'permission', message: 'صلاحية المسؤول مطلوبة.' };
        }
        await new Promise((r) => setTimeout(r, 450));
        this.storage.write('organization', this.model());
        this.theme.organization.set({ ...this.model() });
        this.api.audit('تحديث إعدادات الجهة', this.model().name);
        this.notice.show('تم حفظ إعدادات الجهة.');
        this.settingsForm().reset(this.model());
        return undefined;
      },
    });
  }
  setTheme(id: string): void {
    this.theme.theme.set(id);
    this.notice.show('تم تطبيق هوية الجهة على المكونات والنوافذ.');
  }
  async previewDialog(): Promise<void> {
    await this.dialogs.confirm({
      title: 'هويّة الجهة داخل الحوار',
      description:
        'اللون والخط والاتجاه موروثة من جذر الصفحة. جرّب التنقل بـTab ثم أغلق الحوار؛ يعود التركيز إلى زر الفتح.',
      confirm: 'فهمت',
    });
  }
  async reset(): Promise<void> {
    if (this.resetting()) return;
    if (
      !(await this.dialogs.confirm({
        title: 'إعادة البيانات التجريبية؟',
        description: 'ستعود المعاملات إلى 64 سجلًا، ويُعاد سجل النشاط. تبقى إعدادات الثيم والجلسة.',
        confirm: 'إعادة البيانات',
        danger: true,
      }))
    )
      return;
    this.resetting.set(true);
    try {
      await this.api.reset();
      this.notice.show('أُعيدت البيانات التجريبية.');
    } catch (e) {
      this.notice.show((e as Error).message, true);
    } finally {
      this.resetting.set(false);
    }
  }
}
