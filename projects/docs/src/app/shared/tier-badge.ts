import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ItemTier } from '../site-content';

/** Says whether something is free or Pro. */
@Component({
  selector: 'app-tier-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex h-5 shrink-0 items-center rounded-sm border border-border px-1.5 text-xs font-medium',
    '[class.border-outline]': "tier() === 'pro'",
    '[class.border-transparent]': "tier() === 'free'",
    '[class.bg-accent]': "tier() === 'free'",
  },
  template: `{{ tier() === 'pro' ? 'Pro' : 'Free' }}`,
})
export class TierBadge {
  /** Tier to show. */
  readonly tier = input.required<ItemTier>();
}
