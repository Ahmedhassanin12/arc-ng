import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmTabsImports } from '@arc-ng/ui';
import { CodeBlock } from './code-block';

const SERVER = { command: 'npx', args: ['-y', 'arc-ng-mcp'] };

const CLIENTS = [
  { id: 'claude', name: 'Claude Code', where: 'Run in your terminal', language: 'bash', code: 'claude mcp add arc-ng -- npx -y arc-ng-mcp' },
  { id: 'cursor', name: 'Cursor', where: '.cursor/mcp.json', language: 'json', code: toJson({ mcpServers: { 'arc-ng': SERVER } }) },
  {
    id: 'vscode',
    name: 'VS Code',
    where: '.vscode/mcp.json',
    language: 'json',
    code: toJson({ servers: { 'arc-ng': { type: 'stdio', ...SERVER } } }),
  },
];

function toJson(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/\[\s+("[^\]]*?")\s+\]/g, (_, list: string) => `[${list.replace(/\s+/g, ' ')}]`);
}

/** Two ways to add code: the CLI, or an AI agent through the MCP server. */
@Component({
  selector: 'app-setup-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, HlmTabsImports, RouterLink],
  host: { class: 'grid gap-10 lg:grid-cols-2 lg:gap-16' },
  template: `
    <section class="min-w-0" aria-labelledby="terminal">
      <h3 id="terminal" class="text-base font-semibold">With the command line</h3>
      <p class="mt-1 mb-4 max-w-[60ch] text-sm/6 text-muted-foreground">
        Set up your app once, then add pieces by name. The code lands in your project, so it is yours to change.
      </p>
      <app-code-block [code]="cli" language="bash" label="Terminal" />
      <p class="mt-4 text-sm"><a routerLink="/docs" class="site-link">Read the installation guide</a></p>
    </section>
    <section class="min-w-0" aria-labelledby="agent">
      <h3 id="agent" class="text-base font-semibold">With your AI agent</h3>
      <p class="mt-1 mb-4 max-w-[60ch] text-sm/6 text-muted-foreground">
        Connect the MCP server. Your agent can then search the blocks, read their code and follow the design rules.
      </p>
      <hlm-tabs tab="claude" class="block">
        <hlm-tabs-list aria-label="AI tool">
          @for (client of clients; track client.id) {
            <button [hlmTabsTrigger]="client.id" type="button">{{ client.name }}</button>
          }
        </hlm-tabs-list>
        @for (client of clients; track client.id) {
          <!-- The same height for every tool, so nothing below moves. -->
          <div [hlmTabsContent]="client.id" class="mt-3 min-h-74">
            <app-code-block [code]="client.code" [language]="client.language" [label]="client.where" />
          </div>
        }
      </hlm-tabs>
      <p class="mt-4 text-sm"><a routerLink="/docs/ai" class="site-link">Read the AI docs</a></p>
    </section>
  `,
})
export class SetupPanel {
  protected readonly clients = CLIENTS;
  protected readonly cli = '# Once per app\nnpx arc-ng init\n\n# Add a block and everything it needs\nnpx arc-ng add stats-overview\n\n# Later, update what you have not edited\nnpx arc-ng@latest update';
}
