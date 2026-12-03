// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership
import { Directive } from '@angular/core';
import { BrnDialogClose } from '@spartan-ng/brain/dialog';

@Directive({
  selector: 'button[hlmDialogClose]',
  exportAs: 'hlmDialogClose',
  hostDirectives: [BrnDialogClose],
  host: { 'data-slot': 'dialog-close' },
})
export class HlmDialogClose {}
