// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership
import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: 'optgroup[hlmNativeSelectOptGroup]',
  exportAs: 'hlmNativeSelectOptGroup',
  host: { 'data-slot': 'native-select-optgroup' },
})
export class HlmNativeSelectOptGroup {
  constructor() {
    classes(() => 'bg-[Canvas] text-[CanvasText]');
  }
}
