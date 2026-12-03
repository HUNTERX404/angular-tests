import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  resource,
  signal,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { DemoApi } from '../core/demo-api';
import { UI } from './ui';
import { Icon } from './icon';
@Component({
  selector: 'app-agency',
  imports: [UI, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="agency-picker" (focusout)="blur($event)">
    <div class="agency-search">
      <input
        hlmInput
        [id]="controlId()"
        role="combobox"
        autocomplete="off"
        [attr.aria-expanded]="opened()"
        [attr.aria-controls]="controlId() + '-options'"
        aria-autocomplete="list"
        [attr.aria-activedescendant]="
          opened() && active() >= 0 ? controlId() + '-option-' + active() : null
        "
        [value]="opened() ? query() : value()"
        [disabled]="disabled()"
        [attr.aria-invalid]="invalid()"
        [attr.aria-describedby]="describedBy() || null"
        (focus)="open()"
        (input)="search($any($event.target).value)"
        (keydown)="key($event)"
        placeholder="ابحث عن جهة…"
      /><app-icon name="search" />
    </div>
    @if (opened()) {
      <div
        class="agency-options"
        role="listbox"
        [id]="controlId() + '-options'"
        aria-label="نتائج الجهات"
        [attr.aria-busy]="results.isLoading()"
      >
        @if (results.isLoading()) {
          <p class="muted" role="status">جارٍ البحث عن الجهات…</p>
        } @else {
          @for (agency of results.value() ?? []; track agency; let i = $index) {
            <button
              hlmBtn
              variant="ghost"
              type="button"
              role="option"
              tabindex="-1"
              [id]="controlId() + '-option-' + i"
              [attr.aria-selected]="value() === agency"
              [class.active]="active() === i"
              (mousedown)="$event.preventDefault()"
              (click)="select(agency)"
            >
              {{ agency }}
              @if (value() === agency) {
                <app-icon name="check" />
              }
            </button>
          } @empty {
            <p class="muted">لا توجد جهة مطابقة.</p>
          }
        }
      </div>
    }
  </div>`,
})
export class AgencyControl implements FormValueControl<string> {
  private readonly api = inject(DemoApi);
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  readonly value = model('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touch = output<void>();
  readonly controlId = input('agency');
  readonly describedBy = input('');
  readonly query = signal('');
  private readonly debounced = signal('');
  readonly opened = signal(false);
  readonly active = signal(-1);
  readonly results = resource({
    params: () => (this.opened() ? this.debounced() : undefined),
    loader: ({ params, abortSignal }) => this.api.searchAgencies(params, abortSignal),
  });
  constructor() {
    effect((onCleanup) => {
      const query = this.query();
      const timer = setTimeout(() => this.debounced.set(query), 250);
      onCleanup(() => clearTimeout(timer));
    });
  }
  open(): void {
    if (this.opened()) return;
    this.query.set('');
    this.debounced.set('');
    this.opened.set(true);
    this.active.set(-1);
  }
  search(value: string): void {
    this.query.set(value);
    this.opened.set(true);
    this.active.set(-1);
  }
  select(value: string): void {
    this.value.set(value);
    this.opened.set(false);
    this.active.set(-1);
  }
  blur(event: FocusEvent): void {
    if (!this.el.nativeElement.contains(event.relatedTarget as Node)) {
      this.opened.set(false);
      this.touch.emit();
    }
  }
  key(event: KeyboardEvent): void {
    const options = this.results.value() ?? [];
    if (event.key === 'Escape') {
      event.preventDefault();
      this.opened.set(false);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.open();
      this.active.set(
        options.length
          ? (this.active() + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length
          : -1,
      );
    }
    if (event.key === 'Enter' && this.opened()) {
      event.preventDefault();
      if (options[this.active()]) this.select(options[this.active()]);
    }
  }
  focus(options?: FocusOptions): void {
    this.el.nativeElement.querySelector('input')?.focus(options);
  }
}
