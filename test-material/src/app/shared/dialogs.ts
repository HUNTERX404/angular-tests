import { ChangeDetectionStrategy, Component, Injectable, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { CaseRecord, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui';
import { StatusBadge } from './status';
import { Icon } from './icon';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
export interface DialogData {
  title: string;
  description: string;
  confirm?: string;
  danger?: boolean;
  record?: CaseRecord;
}
@Component({
  selector: 'app-confirm-dialog',
  imports: [UI, StatusBadge, Icon, DatePipe, MatDialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="dialog-inner" dir="rtl">
    <div class="dialog-icon" [class.destructive]="data.danger">
      <app-icon [name]="data.record ? 'file' : data.danger ? 'trash' : 'alert'" />
    </div>
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <p mat-dialog-content class="muted">{{ data.description }}</p>
    @if (data.record; as r) {
      <dl class="record-details">
        <div>
          <dt>الرقم المرجعي</dt>
          <dd class="mono">{{ r.reference }}</dd>
        </div>
        <div>
          <dt>الحالة</dt>
          <dd><app-status [value]="r.status" /></dd>
        </div>
        <div>
          <dt>الجهة</dt>
          <dd>{{ r.agency }}</dd>
        </div>
        <div>
          <dt>مقدّم الطلب</dt>
          <dd>{{ r.applicant }}</dd>
        </div>
        <div>
          <dt>البريد</dt>
          <dd dir="ltr">{{ r.email }}</dd>
        </div>
        <div>
          <dt>الأولوية</dt>
          <dd>{{ priorities[r.priority] }}</dd>
        </div>
        <div>
          <dt>الاستحقاق</dt>
          <dd>{{ r.dueDate }}</dd>
        </div>
        <div>
          <dt>الأقسام المعنية</dt>
          <dd>{{ r.departments.join('، ') || 'غير محدد' }}</dd>
        </div>
        <div>
          <dt>السرية</dt>
          <dd>{{ r.confidential ? 'مراسلة سرية' : 'عادية' }}</dd>
        </div>
        <div>
          <dt>آخر تعديل</dt>
          <dd>{{ r.updatedAt | date: 'yyyy/MM/dd HH:mm' }}</dd>
        </div>
      </dl>
      <p class="detail-note">{{ r.notes || 'لا توجد ملاحظات.' }}</p>
    }
    <div class="dialog-actions">
      <button matButton="outlined" type="button" data-cancel (click)="close(false)">
        {{ data.confirm ? 'إلغاء' : 'إغلاق' }}
      </button>
      @if (data.confirm) {
        <button
          matButton="filled"
          type="button"
          [class.danger-button]="data.danger"
          (click)="close(true)"
        >
          {{ data.confirm }}
        </button>
      }
    </div>
  </div>`,
})
export class ConfirmDialog {
  readonly data = inject<DialogData>(MAT_DIALOG_DATA);
  readonly ref = inject(MatDialogRef<ConfirmDialog, boolean>);
  readonly priorities = PRIORITY_LABELS;
  priorityLabel(priority: keyof typeof PRIORITY_LABELS): string {
    return PRIORITY_LABELS[priority];
  }
  close(value: boolean): void {
    this.ref.close(value);
  }
}
@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly dialogs = inject(MatDialog);
  async confirm(data: DialogData): Promise<boolean> {
    const ref = this.dialogs.open(ConfirmDialog, {
      data,
      width: data.record ? '640px' : '460px',
      maxWidth: 'calc(100vw - 32px)',
      direction: 'rtl',
      autoFocus: '[data-cancel]',
      restoreFocus: true,
    });
    return !!(await firstValueFrom(ref.afterClosed()));
  }
  details(record: CaseRecord): Promise<boolean> {
    return this.confirm({
      title: record.title,
      description: 'تفاصيل المعاملة كما هي محفوظة الآن.',
      record,
    });
  }
}
