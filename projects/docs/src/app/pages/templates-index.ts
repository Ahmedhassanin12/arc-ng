import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { REGISTRY_TEMPLATES } from '../generated/registry-catalog';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-templates-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HlmButtonImports],
  template: `
    <header class="mb-8">
      <h1 class="text-2xl font-semibold tracking-tight">Full-page templates</h1>
      <p class="mt-1 text-sm text-muted-foreground">
        Production-ready dashboards composed strictly from Arc-NG blocks with zero bespoke widgets.
        Live previews use simplified demos in place of the Pro blocks.
      </p>
    </header>

    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      @for (tpl of templates; track tpl.name; let i = $index) {
        <article
          class="flex flex-col rounded-xl border bg-card p-6 text-card-foreground shadow-card transition-[box-shadow,translate] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-card-hover"
          [style.animation]="'arc-rise var(--duration-slow) var(--ease-out) both'"
          [style.animation-delay]="i * 60 + 'ms'"
        >
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-lg font-semibold text-foreground">{{ tpl.title }}</h2>
            <span class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
              Pro
            </span>
          </div>
          <p class="mt-2 text-sm text-muted-foreground">{{ tpl.description }}</p>

          <div class="mt-4 flex flex-1 flex-wrap content-start gap-1.5">
            @for (block of tpl.blocks; track block) {
              <span class="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {{ block }}
              </span>
            }
          </div>

          <a hlmBtn [routerLink]="tpl.route" class="mt-6 w-full">
            Open {{ tpl.title }}
          </a>
        </article>
      }
    </div>
  `,
})
export class TemplatesIndex {
  protected readonly templates = REGISTRY_TEMPLATES;
}
