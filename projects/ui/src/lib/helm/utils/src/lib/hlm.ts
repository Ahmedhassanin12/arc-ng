import { brnClasses, type BrnClassesOptions } from '@spartan-ng/brain/core';
import type { ClassValue } from 'cn';
import { createCn } from 'cn/config';

/**
 * Merges class values and resolves Tailwind CSS conflicts.
 *
 * Registers the Arc-NG elevation tokens so `shadow-popover` replaces a default
 * such as `shadow-xs` instead of losing to it. Add further custom theme values here.
 */
export const hlm = createCn({
  extend: {
    classGroups: {
      shadow: [{ shadow: ['panel', 'popover', 'dialog'] }],
      'font-size': [{ text: ['title', 'figure', 'display'] }],
      ease: [{ ease: ['standard'] }],
    },
  },
});

/**
 * This function dynamically adds and removes classes for a given element without requiring
 * the a class binding (e.g. `[class]="..."`) which may interfere with other class bindings.
 * The classes are merged with `hlm`.
 */
export function classes(
  computed: () => ClassValue[] | string,
  options: Omit<BrnClassesOptions, 'merge'> = {},
) {
  brnClasses(computed, { ...options, merge: hlm });
}
