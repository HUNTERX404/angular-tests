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
import { DEPARTMENTS } from '../core/models';
import { UI } from './ui';
@Component({
  selector: 'app-departments',
  imports: [UI],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<fieldset class="department-options" (focusout)="blur($event)">
    <legend class="sr-only">الأقسام المعنية</legend>
    @for (d of options; track d) {
      <label class="check-label"
        ><hlm-checkbox
          [checked]="value().includes(d)"
          [disabled]="disabled()"
          (checkedChange)="toggle(d, $event)"
        />{{ d }}</label
      >
    }
  </fieldset>`,
})
export class DepartmentsControl implements FormValueControl<string[]> {
  readonly value = model<string[]>([]);
  readonly disabled = input(false);
  readonly touch = output<void>();
  readonly options = DEPARTMENTS;
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);
  toggle(department: string, checked: boolean): void {
    this.value.update((v) =>
      checked ? [...new Set([...v, department])] : v.filter((d) => d !== department),
    );
  }
  blur(event: FocusEvent): void {
    if (!this.el.nativeElement.contains(event.relatedTarget as Node)) this.touch.emit();
  }
  focus(options?: FocusOptions): void {
    this.el.nativeElement.querySelector<HTMLElement>('button,input')?.focus(options);
  }
}
