/** Shapes of the data `scripts/build-docs-content.mjs` writes to `generated/site/`. */

import type { Type } from '@angular/core';

export type ItemKind = 'component' | 'block';
export type ItemTier = 'free' | 'pro';

export interface ItemExample {
  /** Used in the address of the case. */
  readonly id: string;
  readonly title: string;
  /** When to use it, in a sentence. */
  readonly text: string;
  /** What the case is about. Cases of one group follow each other. */
  readonly group: 'Variants' | 'Sizes' | 'States' | 'In use';
  readonly component: Type<unknown>;
  readonly code: string;
  /** Commands for what the code uses and adding the item does not bring. */
  readonly needs: readonly string[];
}

export interface SiteItem {
  readonly kind: ItemKind;
  /** Registry name, used in addresses and install commands. */
  readonly name: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly tier: ItemTier;
}

export interface SiteTemplate {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly blocks: readonly string[];
  readonly wiring: string;
}

export interface ApiMember {
  readonly name: string;
  readonly kind: 'input' | 'model' | 'output';
  readonly required: boolean;
  readonly type: string;
  readonly defaultValue?: string;
  readonly description: string;
}

export interface ApiPart {
  /** Empty for blocks, which have a single element. */
  readonly selector: string;
  readonly members: readonly ApiMember[];
}

export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

export interface ItemDetail {
  readonly description: string;
  readonly usage: string;
  /** Commands for what `usage` uses and adding the item does not bring. */
  readonly usageNeeds: readonly string[];
  readonly usageLanguage: 'ts' | 'html';
  readonly api: readonly ApiPart[];
  readonly keyboard: readonly (readonly [key: string, action: string])[];
  readonly accessibility: readonly string[];
  readonly related: readonly string[];
  readonly dependencies: { readonly ui: readonly string[]; readonly npm: readonly string[] };
  /** Empty for Pro blocks. */
  readonly files: readonly SourceFile[];
}

export type PageSection =
  | { readonly kind: 'html'; readonly html: string }
  | { readonly kind: 'code'; readonly language: string; readonly code: string }
  | { readonly kind: 'h2' | 'h3'; readonly id: string; readonly text: string };

export interface SitePage {
  readonly title: string;
  readonly description: string;
  readonly sections: readonly PageSection[];
}

/** One colour of the design system, with the value it has in each theme. */
export interface ColorToken {
  readonly name: string;
  readonly use: string;
  readonly light: string;
  readonly dark: string;
  /** Lowest contrast on any surface it is used on. */
  readonly contrast?: { readonly light: string; readonly dark: string };
}

export interface ColorGroup {
  readonly id: string;
  readonly title: string;
  readonly tokens: readonly ColorToken[];
}
