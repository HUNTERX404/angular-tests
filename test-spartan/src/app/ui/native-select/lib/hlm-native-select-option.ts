// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership
import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: 'option[hlmNativeSelectOption]',
  exportAs: 'hlmNativeSelectOption',
  host: { 'data-slot': 'native-select-option' },
})
export class HlmNativeSelectOption {
  constructor() {
    classes(() => 'bg-[Canvas] text-[CanvasText]');
  }
}
