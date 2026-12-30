import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Animated concentric orbital hub showing MCP clients connected to Arc-NG. */
@Component({
  selector: 'app-mcp-orbit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'site-bezel site-tile-hover block min-w-0' },
  template: `
    <div class="site-orbit-stage site-aura-cobalt flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div class="relative flex h-64 items-center justify-center overflow-hidden p-4" dir="ltr" aria-hidden="true">
        <!-- Concentric guide rings -->
        <div class="absolute size-56 rounded-full border border-dashed border-border"></div>
        <div class="absolute size-38 rounded-full border border-border"></div>

        <!-- Outer rotating orbit -->
        <div class="site-orbit-outer absolute size-56 rounded-full">
          <span class="site-orbit-chip absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground shadow-popover">
            Claude Code
          </span>
          <span class="site-orbit-chip absolute -bottom-3.5 left-1/2 -translate-x-1/2 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground shadow-popover">
            Cursor
          </span>
        </div>

        <!-- Inner counter-rotating orbit -->
        <div class="site-orbit-inner absolute size-38 rounded-full">
          <span class="site-orbit-chip absolute top-1/2 -start-6 -translate-y-1/2 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground shadow-popover">
            VS Code
          </span>
          <span class="site-orbit-chip absolute top-1/2 -end-5 -translate-y-1/2 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground shadow-popover">
            Codex
          </span>
        </div>

        <!-- Luminous Arc-NG core mark -->
        <div class="relative z-10 flex size-16 items-center justify-center rounded-2xl border border-(--site-cobalt-border) bg-(--site-cobalt) text-(--site-cobalt-foreground) shadow-[var(--site-cobalt-glow)]">
          <svg viewBox="2 9.5 20 11.5" class="h-4.5 w-8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
            <path d="M3.5 19.5a8.5 8.5 0 0 1 17 0" />
            <path d="M12 19.5v0" />
          </svg>
        </div>
      </div>

      <div class="flex flex-wrap items-end justify-between gap-4 border-t border-border bg-card px-5 py-4">
        <div class="min-w-0">
          <h3 class="text-base font-semibold text-foreground">Connect once over MCP</h3>
          <p class="mt-1 max-w-[38ch] text-sm/6 text-muted-foreground">
            Works with Claude Code, Cursor, VS Code, and Codex to search and install real Angular 22 code.
          </p>
        </div>
        <a routerLink="/docs/ai" class="site-link shrink-0 text-sm font-medium text-foreground">MCP guide</a>
      </div>
    </div>
  `,
})
export class McpOrbit {}
