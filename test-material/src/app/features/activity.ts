import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormField, form } from '@angular/forms/signals';
import { DemoApi } from '../core/demo-api';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
@Component({
  selector: 'app-activity',
  imports: [UI, Icon, DatePipe, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section class="page-heading">
      <div>
        <h1>سجل النشاط</h1>
        <p>أثر واضح لكل إضافة وتعديل وحذف داخل هذه النسخة.</p>
      </div>
      <span class="library-pill">{{ api.events().length }} أحداث</span>
    </section>
    <section class="panel">
      <div class="filter-toolbar">
        <div class="search-field">
          <app-icon name="search" /><input
            matInput
            aria-label="البحث في النشاط"
            [formField]="searchForm.search"
            placeholder="ابحث بالإجراء، المستخدم أو الرقم المرجعي…"
          />
        </div>
      </div>
      <div class="audit-list">
        @for (event of filtered(); track event.id) {
          <article class="audit-event">
            <span class="activity-icon"><app-icon name="activity" /></span>
            <div>
              <h2>{{ event.action }}</h2>
              <p>{{ event.actor }}</p>
              <code>{{ event.subject }}</code>
            </div>
            <time
              >{{ event.at | date: 'yyyy/MM/dd'
              }}<small>{{ event.at | date: 'HH:mm' }}</small></time
            >
          </article>
        } @empty {
          <div class="empty-state">
            <app-icon name="search" />
            <h2>لا يوجد نشاط مطابق</h2>
            <p>غيّر كلمة البحث أو نفّذ إجراءً في سجل المعاملات.</p>
          </div>
        }
      </div>
    </section>
    <p class="page-hint">
      سجل تعليمي محلي لآخر 200 حدث. في الإنتاج يُسجَّل على الخادم بهوية موثقة وصلاحيات تمنع تعديله.
    </p>`,
})
export class ActivityPage {
  readonly api = inject(DemoApi);
  readonly model = signal({ search: '' });
  readonly searchForm = form(this.model);
  readonly filtered = computed(() =>
    this.api
      .events()
      .filter((e) => [e.action, e.actor, e.subject].join(' ').includes(this.model().search.trim())),
  );
}
