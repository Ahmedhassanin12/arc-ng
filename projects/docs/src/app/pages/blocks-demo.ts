import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BlockPreview } from '../block-preview';
import { REGISTRY_BLOCKS } from '../generated/registry-catalog';

/**
 * Full-page showcase rendering every block in the catalog via `BlockPreview`.
 * Works in both public-only mode and dedicated Pro preview mode.
 */
@Component({
  selector: 'app-blocks-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview],
  template: `
    <header class="mb-8">
      <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Live block showcase</h1>
      <p class="mt-1 text-sm text-muted-foreground">
        All {{ blocks.length }} Arc-NG blocks rendered sequentially in one scrollable view.
      </p>
    </header>

    <div class="flex flex-col gap-12 pb-12">
      @for (block of blocks; track block.name) {
        <section class="min-w-0">
          <header class="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="text-lg font-semibold tracking-tight">{{ block.title }}</h2>
              <p class="text-xs text-muted-foreground">{{ block.description }}</p>
            </div>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
              [class.bg-success-soft]="block.tier === 'free'"
              [class.text-success]="block.tier === 'free'"
              [class.bg-accent]="block.tier === 'pro'"
              [class.text-accent-foreground]="block.tier === 'pro'"
            >
              {{ block.tier }}
            </span>
          </header>
          <app-block-preview [slug]="block.name" />
        </section>
      }
    </div>
  `,
})
export class BlocksDemo {
  protected readonly blocks = REGISTRY_BLOCKS;
}
