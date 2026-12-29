import { inject, Injectable, signal } from '@angular/core';
import { type BrnCommandConfig, provideBrnCommandConfig } from '@spartan-ng/brain/command';

/** Lower case and without accents, so that `resume` finds `Résumé`. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Whether every word of the search is somewhere in the text, in any order. */
export function matchesWords(text: string, search: string): boolean {
  const haystack = plain(text);
  return plain(search)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/** The other words that find each item of one command menu. */
@Injectable()
export class HlmCommandKeywords {
  private readonly _byItem = signal<ReadonlyMap<object, { value: string; keywords: string }>>(
    new Map(),
  );

  set(item: object, value: string, keywords: string): void {
    this._byItem.update((items) => new Map(items).set(item, { value, keywords }));
  }

  remove(item: object): void {
    this._byItem.update((items) => {
      const rest = new Map(items);
      rest.delete(item);
      return rest;
    });
  }

  of(value: string): string {
    let words = '';
    for (const item of this._byItem().values()) {
      if (item.value === value) words += ` ${item.keywords}`;
    }
    return words;
  }
}

const appToken = provideBrnCommandConfig({});

/** The search of `hlm-command`. A filter that the app provides with `provideBrnCommandConfig` wins. */
export const hlmCommandProviders = [
  HlmCommandKeywords,
  {
    provide: appToken.provide,
    useFactory: (): BrnCommandConfig => {
      const app = inject<BrnCommandConfig>(appToken.provide, { optional: true, skipSelf: true });
      if (app && app.filter !== (appToken.useValue as BrnCommandConfig).filter) return app;
      const keywords = inject(HlmCommandKeywords);
      return { filter: (value, search) => matchesWords(value + keywords.of(value), search) };
    },
  },
];
