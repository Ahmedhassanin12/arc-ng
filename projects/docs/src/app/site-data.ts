import { SITE_ITEMS, SITE_TEMPLATES } from './generated/site/catalog';
import type { ItemKind, SiteItem } from './site-content';

const countOf = (kind: ItemKind, tier?: SiteItem['tier']): number =>
  SITE_ITEMS.filter((item) => item.kind === kind && (!tier || item.tier === tier)).length;

/** Every number shown on the site comes from here, and so from the registry. */
export const SITE_COUNTS = {
  components: countOf('component'),
  blocks: countOf('block'),
  freeBlocks: countOf('block', 'free'),
  proBlocks: countOf('block', 'pro'),
  templates: SITE_TEMPLATES.length,
} as const;

export interface ItemGroup {
  readonly category: string;
  readonly items: readonly SiteItem[];
}

/** Groups items by category, in the order they are written in `projects/docs/content`. */
export function groupItems(items: readonly SiteItem[]): readonly ItemGroup[] {
  const categories = [...new Set(items.map((item) => item.category))];
  return categories.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  }));
}

export const itemsOf = (kind: ItemKind): readonly SiteItem[] => SITE_ITEMS.filter((item) => item.kind === kind);

export const findItem = (name: string): SiteItem | undefined => SITE_ITEMS.find((item) => item.name === name);

export const itemPath = (item: Pick<SiteItem, 'kind' | 'name'>): string => `/${item.kind}s/${item.name}`;
