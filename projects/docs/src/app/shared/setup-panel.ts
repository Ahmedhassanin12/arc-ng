import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcCopyButton, HlmTabsImports } from '@arc-ng/ui';
import { CodeBlock } from './code-block';

const SERVER = '{ "command": "npx", "args": ["-y", "arc-ng-mcp"] }';

const WAYS = [
  { id: 'terminal', name: 'Terminal', note: 'The code lands in your project, so it is yours to change.', language: 'bash', code: 'npx arc-ng init\nnpx arc-ng add sidebar-nav' },
  { id: 'claude', name: 'Claude Code', note: 'Run it in your terminal. Your agent can then find and add components and blocks.', language: 'bash', code: 'claude mcp add arc-ng -- npx -y arc-ng-mcp' },
  { id: 'cursor', name: 'Cursor', note: 'Put it in .cursor/mcp.json. Your agent can then find and add components and blocks.', language: 'json', code: `{\n  "mcpServers": { "arc-ng": ${SERVER} }\n}` },
  {
    id: 'vscode',
    name: 'VS Code',
    note: 'Put it in .vscode/mcp.json. Your agent can then find and add components and blocks.',
    language: 'json',
    code: `{\n  "servers": { "arc-ng": ${SERVER.replace('{ ', '{ "type": "stdio", ')} }\n}`,
  },
];

/** The ways to add code in one panel: the CLI, or an AI agent through the MCP server. */
@Component({
  selector: 'app-setup-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, CodeBlock, HlmTabsImports, RouterLink],
  host: { class: 'block min-w-0' },
  template: `
    <hlm-tabs [tab]="way().id" (tabActivated)="choose($event)" class="site-code block overflow-hidden rounded-xl border border-border">
      <div class="flex items-center justify-between gap-1 p-2 sm:gap-3">
        <div class="site-tabs min-w-0 overflow-x-auto">
          <hlm-tabs-list aria-label="Where you add it">
            @for (item of ways; track item.id) {
              <button [hlmTabsTrigger]="item.id" type="button" class="max-sm:px-1.5">{{ item.name }}</button>
            }
          </hlm-tabs-list>
        </div>
        <arc-copy-button [value]="way().code" label="" copiedLabel="" errorLabel="" variant="ghost" size="icon" class="shrink-0" [ariaLabel]="'Copy for ' + way().name" />
      </div>
      @for (item of ways; track item.id) {
        <!-- The same height for every way, so nothing below moves. -->
        <div [hlmTabsContent]="item.id" class="min-h-27">
          <app-code-block [plain]="true" [numbered]="false" [code]="item.code" [language]="item.language" />
        </div>
      }
    </hlm-tabs>
    <p class="mt-4 min-h-12 text-sm/6 text-muted-foreground sm:min-h-6">
      {{ way().note }}
      <a [routerLink]="way().id === 'terminal' ? '/docs' : '/docs/ai'" class="site-link text-foreground">{{ way().id === 'terminal' ? 'Installation guide' : 'AI docs' }}</a>
    </p>
  `,
})
export class SetupPanel {
  protected readonly ways = WAYS;
  protected readonly way = signal(WAYS[0]);

  protected choose(id: string): void {
    this.way.set(WAYS.find((item) => item.id === id) ?? WAYS[0]);
  }
}
