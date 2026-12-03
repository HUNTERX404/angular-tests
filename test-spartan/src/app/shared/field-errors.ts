import { ChangeDetectionStrategy, Component, input, Signal } from '@angular/core';
type ErrorField = () => {
  touched: Signal<boolean>;
  invalid: Signal<boolean>;
  errors: Signal<readonly { kind: string; message?: string }[]>;
};
@Component({
  selector: 'app-field-errors',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (field()().touched() && field()().invalid()) {
    <span class="field-error" [id]="errorId()">
      @for (e of field()().errors(); track $index) {
        <span>{{ e.message }}</span>
      }
    </span>
  }`,
})
export class FieldErrors {
  readonly field = input.required<ErrorField>();
  readonly errorId = input('');
}
