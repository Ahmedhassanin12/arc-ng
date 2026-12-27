import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports, HlmSelectImports, HlmTabsImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { ApiTable } from '../shared/api-table';
import { ComponentExample } from '../shared/component-example';
import { CodeBlock } from '../shared/code-block';
import { InstallCommand } from '../shared/install-command';
import { PreviewFrame } from '../shared/preview-frame';
import { TierBadge } from '../shared/tier-badge';
import type { ItemDetail, ItemExample, ItemKind } from '../site-content';
import { findItem, itemPath, itemsOf } from '../site-data';
import { NotFound } from './not-found';

/** Page of one component or block. */
@Component({
  selector: 'app-item-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ApiTable,
    CodeBlock,
    ComponentExample,
    HlmButtonImports,
    HlmSelectImports,
    HlmTabsImports,
    InstallCommand,
    NgIcon,
    NotFound,
    PreviewFrame,
    RouterLink,
    TierBadge,
  ],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  template: `
    @let item = this.item();
    @let detail = this.detail();
    @if (item && detail && item.kind === kind()) {
      <!-- The list beside it has its own column, so the preview keeps its width when the list arrives. -->
      <div class="grid grid-cols-1 gap-10" [class.xl:grid-cols-[minmax(0,1fr)_--spacing(44)]]="examples().length">
        <article class="grid min-w-0 gap-12 py-8 lg:py-10">
          <header>
            <div class="mb-6 flex items-center justify-between gap-4 text-sm">
              <nav aria-label="Breadcrumb">
                <ol class="flex items-center gap-2 text-muted-foreground">
                  <li><a [routerLink]="'/' + kind() + 's'" class="site-nav-link">{{ kind() === 'block' ? 'Blocks' : 'Components' }}</a></li>
                  <li class="flex items-center gap-2"><ng-icon name="lucideChevronRight" class="icon-4" aria-hidden="true" />{{ item.category }}</li>
                </ol>
              </nav>
              <!-- A missing neighbour keeps its place, so the other button never moves. -->
              <div class="flex gap-1">
                @if (neighbours().previous; as other) {
                  <a hlmBtn variant="outline" size="icon" [routerLink]="path(other)" [attr.aria-label]="'Previous: ' + other.title" [title]="other.title">
                    <ng-icon name="lucideChevronLeft" aria-hidden="true" />
                  </a>
                } @else {
                  <span class="size-9"></span>
                }
                @if (neighbours().next; as other) {
                  <a hlmBtn variant="outline" size="icon" [routerLink]="path(other)" [attr.aria-label]="'Next: ' + other.title" [title]="other.title">
                    <ng-icon name="lucideChevronRight" aria-hidden="true" />
                  </a>
                } @else {
                  <span class="size-9"></span>
                }
              </div>
            </div>
            <div class="flex items-center gap-3">
              <h1 class="text-display font-semibold">{{ item.title }}</h1>
              <app-tier-badge [tier]="item.tier" />
            </div>
            <p class="mt-3 max-w-[60ch] text-base/7 text-muted-foreground">{{ detail.description }}</p>
            <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <app-install-command [command]="command()" />
              <a target="_blank" rel="noopener" [href]="markdownPath()" class="site-link text-sm">View as Markdown</a>
            </div>
          </header>

          <hlm-tabs tab="preview" class="block min-w-0">
            <!-- The preview draws its own controls at the other end of this row. -->
            <hlm-tabs-list aria-label="Preview, code or source" class="relative z-10">
              <button hlmTabsTrigger="preview" type="button">Preview</button>
              <button hlmTabsTrigger="code" type="button">Code</button>
              <button hlmTabsTrigger="source" type="button">Source</button>
            </hlm-tabs-list>
            <div hlmTabsContent="preview" class="-mt-9 pointer-coarse:-mt-12">
              <app-preview-frame [name]="item.name" [title]="item.title" />
              @if (item.tier === 'pro') {
                <p class="mt-3 text-sm text-muted-foreground">
                  This is a simplified demo. The Pro block has all the inputs and outputs listed below.
                </p>
              }
            </div>
            <div hlmTabsContent="code" class="mt-3 min-h-104">
              @if (usageNeeds().length) {
                <p class="mb-3 text-sm/6 text-muted-foreground">
                  Also needs
                  @for (command of usageNeeds(); track command; let last = $last) {
                    <code class="text-foreground">{{ command }}</code>{{ last ? '.' : ' and ' }}
                  }
                </p>
              }
              <app-code-block [code]="usage()" language="ts" label="example.ts" [limitHeight]="true" />
            </div>
            <div hlmTabsContent="source" class="mt-3 min-h-104">
              @if (file()) {
                <p class="mb-3 text-sm text-muted-foreground">
                  The command above copies {{ detail.files.length === 1 ? 'this file' : 'these files' }} into your app, so you can change
                  {{ detail.files.length === 1 ? 'it' : 'them' }}. To use the {{ kind() }}, the Code tab is all you need.
                </p>
              }
              @if (file(); as open) {
                <app-code-block [code]="open.content" language="ts" [label]="open.path" [limitHeight]="true">
                  @if (detail.files.length > 1) {
                    <hlm-select codeTitle [value]="open.path" (valueChange)="openFile($event)">
                      <hlm-select-trigger size="sm" class="max-w-full border-0 bg-transparent font-mono" aria-label="File">
                        <hlm-select-value />
                      </hlm-select-trigger>
                      <hlm-select-content *hlmSelectPortal class="w-auto font-mono">
                        <hlm-select-group>
                          @for (option of detail.files; track option.path) {
                            <hlm-select-item [value]="option.path">{{ option.path }}</hlm-select-item>
                          }
                        </hlm-select-group>
                      </hlm-select-content>
                    </hlm-select>
                  }
                </app-code-block>
              } @else {
                <div class="grid min-h-104 place-content-center justify-items-start gap-4 rounded-lg shadow-panel border border-border bg-card p-6 sm:justify-items-center sm:text-center">
                  <h2 class="text-title font-semibold">Part of Arc-NG Pro (in development)</h2>
                  <p class="max-w-md text-sm/6 text-muted-foreground">
                    Arc-NG Pro is not commercially available yet. You can evaluate the live demo and API here, or request early access and tell us if you need this block.
                  </p>
                  <a hlmBtn routerLink="/pro" fragment="early-access">Request Early Access</a>
                </div>
              }
            </div>
          </hlm-tabs>

          @if (examples().length) {
            <section class="grid min-w-0 gap-10" aria-labelledby="examples">
              <div>
                <h2 id="examples" class="scroll-mt-32 lg:scroll-mt-20 text-title font-semibold">Examples</h2>
                <p class="mt-2 max-w-[68ch] text-sm/6 text-muted-foreground">
                  Every case works here, in light, dark and right to left.
                  @if (kind() === 'block') {
                    The code is for a file in <code class="text-foreground">src/app</code>, next to the
                    <code class="text-foreground">blocks</code> folder.
                  }
                  Import from <code class="text-foreground">src/app/ui</code> instead of
                  <code class="text-foreground">&#64;arc-ng/ui</code>.
                  @if (item.tier === 'pro') {
                    The previews are simplified demos. The code is for the real block.
                  }
                </p>
              </div>
              @for (group of groups(); track group.title) {
                <section class="grid min-w-0 gap-8" [attr.aria-labelledby]="group.id">
                  <h3 [id]="group.id" class="scroll-mt-32 lg:scroll-mt-20 border-b border-border pb-2 text-base font-semibold">{{ group.title }}</h3>
                  @for (example of group.examples; track example) {
                    <app-component-example [example]="example" [wide]="kind() === 'block'" />
                  }
                </section>
              }
            </section>
          }
          @if (detail.usage && (kind() === 'block' || !examples().length)) {
            <section class="min-w-0" aria-labelledby="usage">
              <h2 id="usage" class="text-title font-semibold">Usage</h2>
              <p class="mt-2 mb-4 max-w-[68ch] text-sm/6 text-muted-foreground">
                The block gets all its data from you and tells you what people do.
              </p>
              <app-code-block [code]="detail.usage" [language]="detail.usageLanguage" />
            </section>
          }

          <section class="min-w-0" aria-labelledby="api">
            <h2 id="api" class="scroll-mt-32 lg:scroll-mt-20 mb-4 text-title font-semibold">Inputs and outputs</h2>
            <app-api-table [parts]="detail.api" />
          </section>

          @if (detail.keyboard.length) {
            <section aria-labelledby="keyboard">
              <h2 id="keyboard" class="scroll-mt-32 lg:scroll-mt-20 mb-4 text-title font-semibold">Keyboard</h2>
              <table class="w-full max-w-3xl text-sm">
                <thead class="text-muted-foreground">
                  <tr class="border-b border-border">
                    <th scope="col" class="py-2 pe-4 text-start font-medium">Key</th>
                    <th scope="col" class="py-2 text-start font-medium">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of detail.keyboard; track row[0]) {
                    <tr class="border-b border-border align-top">
                      <th scope="row" class="w-2/5 py-3 pe-4 text-start font-medium">{{ row[0] }}</th>
                      <td class="py-3">{{ row[1] }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>
          }

          <section aria-labelledby="accessibility">
            <h2 id="accessibility" class="scroll-mt-32 lg:scroll-mt-20 mb-4 text-title font-semibold">Accessibility</h2>
            <ul class="max-w-[68ch] list-disc space-y-2 ps-5 text-base/7">
              @for (note of detail.accessibility; track note) {
                <li>{{ note }}</li>
              }
            </ul>
          </section>

          @if (detail.dependencies.ui.length || detail.dependencies.npm.length) {
            <section aria-labelledby="installs">
              <h2 id="installs" class="mb-4 text-title font-semibold">Also installs</h2>
              <dl class="grid max-w-3xl gap-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                @if (dependencies().length) {
                  <dt class="text-muted-foreground">Components</dt>
                  <dd class="flex flex-wrap gap-x-4 gap-y-1">
                    @for (dependency of dependencies(); track dependency.name) {
                      <a [routerLink]="path(dependency)" class="site-link">{{ dependency.title }}</a>
                    }
                  </dd>
                }
                @if (detail.dependencies.npm.length) {
                  <dt class="text-muted-foreground">npm packages</dt>
                  <dd class="flex flex-wrap gap-x-4 gap-y-1">
                    @for (name of detail.dependencies.npm; track name) {
                      <code>{{ name }}</code>
                    }
                  </dd>
                }
              </dl>
            </section>
          }

          <section aria-labelledby="related">
            <h2 id="related" class="mb-2 text-title font-semibold">Related</h2>
            <ul class="max-w-3xl divide-y divide-border">
              @for (other of related(); track other.name) {
                <li class="grid gap-x-6 py-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                  <span><a [routerLink]="path(other)" class="site-link font-medium">{{ other.title }}</a></span>
                  <span class="text-muted-foreground">{{ other.summary }}</span>
                </li>
              }
            </ul>
          </section>
        </article>
        @if (examples().length) {
          <nav aria-label="On this page" class="sticky top-14 hidden h-fit max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-10 text-sm xl:block">
            <h2 class="font-medium">On this page</h2>
            <ul class="mt-3 grid gap-2">
              @for (entry of contents(); track entry.id) {
                <li [class.ps-3]="entry.level === 1" [class.ps-6]="entry.level === 2"><a [routerLink]="[]" [fragment]="entry.id" class="site-nav-link">{{ entry.title }}</a></li>
              }
            </ul>
          </nav>
        }
      </div>
    } @else {
      <app-not-found />
    }
  `,
})
export class ItemPage {
  /** Registry name from the address. */
  readonly slug = input.required<string>();
  /** Whether this address is for components or blocks. */
  readonly kind = input.required<ItemKind>();
  /** Reference content, loaded by the route. */
  readonly detail = input<ItemDetail | null>(null);
  /** Every case, loaded by the route. */
  readonly examples = input<readonly ItemExample[]>([]);

  protected readonly item = computed(() => findItem(this.slug()));
  protected readonly command = computed(() => `npx arc-ng add ${this.slug()}`);
  protected readonly markdownPath = computed(() => `/${this.kind()}s/${this.slug()}.md`);
  /** Complete code to start with: the preview of a component, or the first case of a block. */
  protected readonly usage = computed(() =>
    this.kind() === 'component' ? (this.detail()?.usage ?? '') : (this.examples()[0]?.code ?? this.detail()?.usage ?? ''),
  );
  protected readonly usageNeeds = computed(
    () => (this.kind() === 'component' ? this.detail()?.usageNeeds : this.examples()[0]?.needs) ?? [],
  );
  protected readonly file = linkedSignal(() => {
    const files = this.detail()?.files ?? [];
    // The index only re-exports the others, so start with the main component.
    return files.find((file) => file.path.endsWith(`hlm-${this.slug()}.ts`)) ?? files.at(-1);
  });
  protected readonly related = computed(() => this.resolve(this.detail()?.related));
  protected readonly dependencies = computed(() => this.resolve(this.detail()?.dependencies.ui));
  protected readonly neighbours = computed(() => {
    const items = itemsOf(this.kind());
    const index = items.findIndex((item) => item.name === this.slug());
    return { previous: items[index - 1], next: items[index + 1] };
  });
  protected readonly groups = computed(() =>
    [...new Set(this.examples().map((example) => example.group))].map((title) => ({
      id: `examples-${title.toLowerCase().replace(' ', '-')}`,
      title,
      examples: this.examples().filter((example) => example.group === title),
    })),
  );
  protected readonly contents = computed(() => [
    { id: 'examples', title: 'Examples', level: 0 },
    ...this.groups().flatMap((group) => [
      { id: group.id, title: group.title, level: 1 },
      ...group.examples.map(({ id, title }) => ({ id, title, level: 2 })),
    ]),
    { id: 'api', title: 'Inputs and outputs', level: 0 },
    ...(this.detail()?.keyboard.length ? [{ id: 'keyboard', title: 'Keyboard', level: 0 }] : []),
    { id: 'accessibility', title: 'Accessibility', level: 0 },
  ]);
  protected readonly path = itemPath;

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const detail = this.detail();
      if (detail) meta.updateTag({ name: 'description', content: detail.description });
    });
  }

  protected openFile(path: string | null | undefined): void {
    const file = this.detail()?.files.find((option) => option.path === path);
    if (file) this.file.set(file);
  }

  private resolve(names: readonly string[] = []) {
    return names.map(findItem).filter((item) => item !== undefined);
  }
}
