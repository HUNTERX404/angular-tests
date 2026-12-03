import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, form } from '@angular/forms/signals';
import { LIBRARY } from '../core/variant';
import { GUIDE, COMPARISON, SOURCES } from './guide-data';
import { UI } from '../shared/ui';
import { Icon } from '../shared/icon';
import { NoticeService } from '../shared/notifications';
@Component({
  selector: 'app-guide',
  imports: [RouterLink, UI, Icon, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './guide.html',
})
export class GuidePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notice = inject(NoticeService);
  private readonly params = toSignal(this.route.queryParamMap);
  readonly library = LIBRARY;
  readonly sections = GUIDE;
  readonly comparison = COMPARISON;
  readonly sources = SOURCES;
  readonly model = signal({ search: '' });
  readonly searchForm = form(this.model);
  readonly navOpen = signal(false);
  readonly current = computed(
    () => this.sections.find((s) => s.id === this.params()?.get('section')) ?? this.sections[0],
  );
  readonly matches = computed(() => {
    const q = this.model().search.trim().toLowerCase();
    return q ? this.sections.filter((s) => JSON.stringify(s).toLowerCase().includes(q)) : [];
  });
  readonly otherUrl = `http://localhost:${LIBRARY.otherPort}/guide`;
  select(id: string): void {
    this.navOpen.set(false);
    this.model.set({ search: '' });
    void this.router.navigate(['/guide'], { queryParams: { section: id } });
  }
  async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.notice.show('نُسخ المثال.');
    } catch {
      this.notice.show('تعذّر النسخ التلقائي. يمكنك تحديد النص داخل المثال ونسخه.', true);
    }
  }
}
