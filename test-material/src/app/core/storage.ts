import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LIBRARY } from './variant';
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly available = signal(true);
  private readonly memory = new Map<string, unknown>();
  read<T>(key: string, fallback: T): T {
    if (!this.browser) return fallback;
    try {
      const data = localStorage.getItem(`diwan-${LIBRARY.id}-${key}`);
      return data ? (JSON.parse(data) as T) : fallback;
    } catch {
      this.available.set(false);
      return (this.memory.get(key) as T) ?? fallback;
    }
  }
  write(key: string, value: unknown): void {
    this.memory.set(key, value);
    if (this.browser) {
      try {
        localStorage.setItem(`diwan-${LIBRARY.id}-${key}`, JSON.stringify(value));
      } catch {
        this.available.set(false);
      }
    }
  }
  remove(key: string): void {
    this.memory.delete(key);
    if (this.browser) {
      try {
        localStorage.removeItem(`diwan-${LIBRARY.id}-${key}`);
      } catch {
        this.available.set(false);
      }
    }
  }
}
