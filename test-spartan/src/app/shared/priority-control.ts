import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Priority, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui';
@Component({
  selector: 'app-priority',
  imports: [UI],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div
    class="priority-options"
    role="radiogroup"
    aria-label="أولوية المعاملة"
    (focusout)="onBlur($event)"
  >
    @for (option of options; track option) {
      <button
        hlmBtn
        variant="outline"
        type="button"
        role="radio"
        [attr.aria-checked]="value() === option"
        [class.selected]="value() === option"
        [disabled]="disabled()"
        [attr.tabindex]="value() === option ? 0 : -1"
        (keydown)="onKey($event, option)"
        (click)="value.set(option)"
      >
        {{ labels[option] }}
      </button>
    }
  </div>`,
})
export class PriorityControl implements FormValueControl<Priority> {
  readonly value = model<Priority>('normal');
  readonly disabled = input(false);
  readonly touch = output<void>();
  readonly options: Priority[] = ['normal', 'urgent', 'critical'];
  readonly labels = PRIORITY_LABELS;
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  onBlur(event: FocusEvent): void {
    if (!this.element.nativeElement.contains(event.relatedTarget as Node)) this.touch.emit();
  }
  onKey(event: KeyboardEvent, option: Priority): void {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key))
      return;
    event.preventDefault();
    const index = this.options.indexOf(option);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? 2
          : (index + (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? 1 : 2)) % 3;
    this.value.set(this.options[next]);
    this.element.nativeElement.querySelectorAll('button')[next]?.focus();
  }
  focus(options?: FocusOptions): void {
    this.element.nativeElement.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus(options);
  }
}
