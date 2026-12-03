// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership
import { Directive } from '@angular/core';
import { BrnDialogTrigger } from '@spartan-ng/brain/dialog';

@Directive({
  selector: 'button[hlmDialogTrigger],button[hlmDialogTriggerFor]',
  exportAs: 'hlmDialogTrigger',
  hostDirectives: [
    {
      directive: BrnDialogTrigger,
      inputs: ['id', 'brnDialogTriggerFor: hlmDialogTriggerFor', 'type'],
    },
  ],
  host: { 'data-slot': 'dialog-trigger' },
})
export class HlmDialogTrigger {}
