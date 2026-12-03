import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { createAngularTable, getCoreRowModel, ColumnDef } from '@tanstack/angular-table';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { CaseRecord, PRIORITY_LABELS } from '../core/models';
import { UI } from './ui';
import { Icon } from './icon';
import { StatusBadge } from './status';
@Component({
  selector: 'app-record-table',
  imports: [UI, Icon, StatusBadge, DatePipe, RouterLink, HlmTableImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './record-table.html',
})
export class RecordTable {
  readonly rows = input<CaseRecord[]>([]);
  readonly selected = input<string[]>([]);
  readonly showSelection = input(true);
  readonly compact = input(false);
  readonly canDelete = input(false);
  readonly busy = input(false);
  readonly sort = input('createdAt');
  readonly direction = input<'asc' | 'desc'>('desc');
  readonly toggle = output<string>();
  readonly selectPage = output<void>();
  readonly details = output<CaseRecord>();
  readonly remove = output<CaseRecord>();
  readonly sortChange = output<{ active: string; direction: string }>();
  readonly allSelected = computed(
    () => this.rows().length > 0 && this.rows().every((r) => this.selected().includes(r.id)),
  );
  readonly someSelected = computed(
    () => this.rows().some((r) => this.selected().includes(r.id)) && !this.allSelected(),
  );
  readonly priorities = PRIORITY_LABELS;
  priorityLabel(priority: keyof typeof PRIORITY_LABELS): string {
    return PRIORITY_LABELS[priority];
  }

  readonly columns = computed<ColumnDef<CaseRecord>[]>(() => [
    ...(this.showSelection() ? [{ id: 'selection' }] : []),
    { accessorKey: 'reference' },
    { accessorKey: 'agency' },
    ...(this.compact()
      ? []
      : [{ accessorKey: 'applicant' }, { accessorKey: 'priority' }, { accessorKey: 'dueDate' }]),
    { accessorKey: 'status' },
    { id: 'actions' },
  ]);
  readonly table = createAngularTable(() => ({
    data: this.rows(),
    columns: this.columns(),
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    manualSorting: true,
    manualPagination: true,
    manualFiltering: true,
    state: { sorting: [{ id: this.sort(), desc: this.direction() === 'desc' }] },
  }));
  readonly headings: Record<string, string> = {
    reference: 'المعاملة',
    agency: 'الجهة',
    applicant: 'مقدّم الطلب',
    priority: 'الأولوية',
    dueDate: 'الاستحقاق',
    status: 'الحالة',
  };
  changeSort(id: string): void {
    this.sortChange.emit({
      active: id,
      direction: this.sort() === id && this.direction() === 'asc' ? 'desc' : 'asc',
    });
  }
}
