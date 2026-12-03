// Source: @spartan-ng/cli 1.11.2 · MIT · Nova style · local Helm ownership
import { CdkMenuGroup } from '@angular/cdk/menu';
import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmDropdownMenuGroup],hlm-dropdown-menu-group',
  exportAs: 'hlmDropdownMenuGroup',
  hostDirectives: [CdkMenuGroup],
  host: { 'data-slot': 'dropdown-menu-group' },
})
export class HlmDropdownMenuGroup {
  constructor() {
    classes(() => 'block');
  }
}
