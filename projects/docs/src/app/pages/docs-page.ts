import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { REGISTRY_TOKENS_CSS } from '../generated/registry-catalog';
import { SITE_CONFIG } from '../site.config';

const MCP_CLAUDE = `claude mcp add arc-ng -- npx -y arc-ng-mcp

# With Pro license key
claude mcp add arc-ng -e ARC_NG_LICENSE_KEY=YOUR_KEY -- npx -y arc-ng-mcp`;

const MCP_CURSOR = `{
  "mcpServers": {
    "arc-ng": {
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"],
      "env": {
        "ARC_NG_LICENSE_KEY": "YOUR_KEY_OPTIONAL"
      }
    }
  }
}`;

const MCP_VSCODE = `{
  "servers": {
    "arc-ng": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "arc-ng-mcp"],
      "env": {
        "ARC_NG_LICENSE_KEY": "YOUR_KEY_OPTIONAL"
      }
    }
  }
}`;

const CLI_SNIPPET = `# 1. Initialize tokens & config in your Angular 22 + Tailwind v4 app
npx arc-ng init

# 2. List all available blocks
npx arc-ng list

# 3. Install any free block (copies source + UI deps)
npx arc-ng add stats-overview

# 4. Update files you have not edited (commit arc-ng.lock.json)
npx arc-ng@latest update

# 5. Activate Pro license for Pro blocks & templates
npx arc-ng login YOUR_LEMON_SQUEEZY_KEY
npx arc-ng add data-table`;

@Component({
  selector: 'app-docs-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, HlmButtonImports],
  template: `
    <div class="mx-auto max-w-4xl pb-12">
      <header class="mb-10">
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Documentation</h1>
        <p class="mt-2 text-sm text-muted-foreground sm:text-base">
          Install Arc-NG in your Angular 22 workspace, customize design tokens, connect the MCP
          server, and review licensing terms.
        </p>
        <nav aria-label="Documentation sections" class="mt-5 flex flex-wrap gap-2 text-xs font-medium">
          <a href="#installation" class="rounded-full border bg-card px-3 py-1 hover:bg-muted">Installation</a>
          <a href="#theming" class="rounded-full border bg-card px-3 py-1 hover:bg-muted">Theming</a>
          <a href="#mcp" class="rounded-full border bg-card px-3 py-1 hover:bg-muted">MCP setup</a>
          <a href="#license" class="rounded-full border bg-card px-3 py-1 hover:bg-muted">License</a>
        </nav>
      </header>

      <div class="flex flex-col gap-12">
        <!-- Installation -->
        <section id="installation" class="scroll-mt-8">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl font-semibold tracking-tight">Installation</h2>
            <button hlmBtn type="button" variant="outline" size="xs" (click)="copy('cli', cliSnippet)">
              {{ copied() === 'cli' ? 'Copied' : 'Copy commands' }}
            </button>
          </div>
          <p class="mt-2 text-sm text-muted-foreground">
            Requires Angular 22+ and Tailwind CSS v4. The CLI writes files directly into your repo,
            rewrites relative imports, installs missing npm dependencies, and registers the
            spartan-ng preset CSS automatically.
          </p>
          <pre class="mt-4 overflow-x-auto rounded-xl border bg-card p-4 text-xs leading-relaxed text-foreground shadow-card"><code>{{ cliSnippet }}</code></pre>
        </section>

        <!-- Theming -->
        <section id="theming" class="scroll-mt-8">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl font-semibold tracking-tight">Theming &amp; design tokens</h2>
            <button hlmBtn type="button" variant="outline" size="xs" (click)="copy('tokens', tokensPreview)">
              {{ copied() === 'tokens' ? 'Copied' : 'Copy tokens.css' }}
            </button>
          </div>
          <p class="mt-2 text-sm text-muted-foreground">
            Arc-NG uses semantic CSS custom properties — no raw hex values and no
            <code class="rounded bg-muted px-1 py-0.5 text-xs">dark:</code> overrides inside blocks.
            Always toggle <code class="rounded bg-muted px-1 py-0.5 text-xs">.dark</code> on
            <code class="rounded bg-muted px-1 py-0.5 text-xs">document.documentElement</code> so
            CDK overlay portals inherit dark tokens. See the
            <a routerLink="/spartan" class="font-medium text-primary hover:underline">Spartan primitives demo</a>.
          </p>
          <pre class="mt-4 max-h-96 overflow-auto rounded-xl border bg-card p-4 text-xs leading-relaxed text-foreground shadow-card"><code>{{ tokensPreview }}</code></pre>
        </section>

        <!-- MCP setup -->
        <section id="mcp" class="scroll-mt-8">
          <h2 class="text-xl font-semibold tracking-tight">MCP server setup</h2>
          <p class="mt-2 text-sm text-muted-foreground">
            Connect <code class="rounded bg-muted px-1 py-0.5 text-xs">arc-ng-mcp</code> so AI
            assistants can discover blocks, check input/output APIs, read
            <code class="rounded bg-muted px-1 py-0.5 text-xs">AGENTS.md</code> conventions, and
            apply exact design tokens.
          </p>

          <div class="mt-5 flex flex-col gap-4">
            <article class="overflow-hidden rounded-xl border bg-card shadow-card">
              <div class="flex items-center justify-between border-b bg-muted/50 px-4 py-2.5">
                <h3 class="text-xs font-semibold">Claude Code</h3>
                <button hlmBtn type="button" variant="outline" size="xs" (click)="copy('claude', mcpClaude)">
                  {{ copied() === 'claude' ? 'Copied' : 'Copy' }}
                </button>
              </div>
              <pre class="overflow-x-auto p-4 text-xs leading-relaxed"><code>{{ mcpClaude }}</code></pre>
            </article>

            <article class="overflow-hidden rounded-xl border bg-card shadow-card">
              <div class="flex items-center justify-between border-b bg-muted/50 px-4 py-2.5">
                <h3 class="text-xs font-semibold">Cursor (<code>.cursor/mcp.json</code>)</h3>
                <button hlmBtn type="button" variant="outline" size="xs" (click)="copy('cursor', mcpCursor)">
                  {{ copied() === 'cursor' ? 'Copied' : 'Copy' }}
                </button>
              </div>
              <pre class="overflow-x-auto p-4 text-xs leading-relaxed"><code>{{ mcpCursor }}</code></pre>
            </article>

            <article class="overflow-hidden rounded-xl border bg-card shadow-card">
              <div class="flex items-center justify-between border-b bg-muted/50 px-4 py-2.5">
                <h3 class="text-xs font-semibold">VS Code (<code>.vscode/mcp.json</code>)</h3>
                <button hlmBtn type="button" variant="outline" size="xs" (click)="copy('vscode', mcpVscode)">
                  {{ copied() === 'vscode' ? 'Copied' : 'Copy' }}
                </button>
              </div>
              <pre class="overflow-x-auto p-4 text-xs leading-relaxed"><code>{{ mcpVscode }}</code></pre>
            </article>
          </div>
        </section>

        <!-- License -->
        <section id="license" class="scroll-mt-8">
          <h2 class="text-xl font-semibold tracking-tight">License terms</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <article class="rounded-xl border bg-card p-5 shadow-card">
              <h3 class="text-base font-semibold">Free tier (MIT)</h3>
              <p class="mt-2 text-sm text-muted-foreground">
                <code>&#64;arc-ng/ui</code>, <code>tokens.css</code>, and all 6 free blocks are
                released under the permissive MIT license for personal and commercial use.
              </p>
            </article>
            <article class="rounded-xl border bg-card p-5 shadow-card">
              <h3 class="text-base font-semibold">Pro license (Personal &amp; Team)</h3>
              <p class="mt-2 text-sm text-muted-foreground">
                One-time license (&#36;{{ site.pricing.personal }} Personal / &#36;{{ site.pricing.team }}
                Team up to 10 developers). Build unlimited end-user apps and client projects;
                redistribution as a competing UI library or template pack is prohibited.
              </p>
            </article>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class DocsPage {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly site = SITE_CONFIG;
  protected readonly cliSnippet = CLI_SNIPPET;
  protected readonly tokensPreview = REGISTRY_TOKENS_CSS;
  protected readonly mcpClaude = MCP_CLAUDE;
  protected readonly mcpCursor = MCP_CURSOR;
  protected readonly mcpVscode = MCP_VSCODE;
  protected readonly copied = signal('');

  protected copy(key: string, text: string): void {
    if (!this.isBrowser) return;
    navigator.clipboard?.writeText(text).catch(() => undefined);
    this.copied.set(key);
    setTimeout(() => {
      if (this.copied() === key) this.copied.set('');
    }, 1800);
  }
}
