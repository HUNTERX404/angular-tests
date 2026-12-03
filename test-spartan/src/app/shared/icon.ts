import { ChangeDetectionStrategy, Component, input } from '@angular/core';
// Small, consistent geometric icon set, drawn as inline paths; no external font/network.
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path [attr.d]="paths[name()] || paths['file']" />
  </svg>`,
  host: { 'aria-hidden': 'true', class: 'app-icon' },
})
export class Icon {
  readonly name = input('file');
  readonly paths: Record<string, string> = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h5',
    plus: 'M12 5v14 M5 12h14',
    search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    chevron: 'M9 5l7 7-7 7',
    down: 'M6 9l6 6 6-6',
    close: 'M6 6l12 12 M18 6L6 18',
    check: 'M5 12l4 4L19 6',
    clock: 'M12 7v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    edit: 'M16 3l5 5 M4 16L17 3a2 2 0 0 1 3 3L7 19l-4 1z',
    trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
    settings:
      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
    book: 'M12 5v16 M3 3c4-1 7 0 9 2 2-2 5-3 9-2v16c-4-1-7 0-9 2-2-2-5-3-9-2z',
    code: 'M8 5L2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18',
    logout: 'M9 4H4v16h5 M10 12h12 M17 7l5 5-5 5',
    menu: 'M4 6h16 M4 12h16 M4 18h16',
    building: 'M4 21V5l8-3 8 3v16 M2 21h20 M8 7h1 M15 7h1 M8 11h1 M15 11h1 M10 21v-6h4v6',
    shield: 'M12 2l9 4v6c0 5-9 10-9 10S3 17 3 12V6z M8 12l3 3 5-6',
    activity: 'M3 12h4l3-9 4 18 3-9h4',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
    sun: 'M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
    download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
    refresh: 'M20 7a9 9 0 1 0 1 9 M20 2v5h-5',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    alert: 'M12 3L2 21h20z M12 9v5 M12 17v.1',
    copy: 'M9 9h12v12H9z M15 9V3H3v12h6',
    lock: 'M6 10V7a6 6 0 0 1 12 0v3 M4 10h16v12H4z M12 14v4',
  };
}
