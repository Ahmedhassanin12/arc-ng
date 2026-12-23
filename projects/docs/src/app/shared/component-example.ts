import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { ArcCopyButton, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCodeXml } from '@ng-icons/lucide';
import type { ItemExample } from '../site-content';
import { CodeBlock } from './code-block';

/** One case of a component: what it is for, the live result, and its code. */
@Component({
  selector: 'app-component-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, CodeBlock, HlmButtonImports, NgComponentOutlet, NgIcon],
  providers: [provideIcons({ lucideCodeXml })],
  host: { class: 'block min-w-0' },
  template: `
    @let item = example();
    <h3 [id]="item.id" class="scroll-mt-32 lg:scroll-mt-20 text-base font-semibold">{{ item.title }}</h3>
    <p class="mt-1 max-w-[68ch] text-sm/6 text-muted-foreground">{{ item.text }}</p>
    <div class="mt-4 overflow-hidden rounded-lg border">
      <div class="flex min-h-48 items-center justify-center overflow-x-auto p-6 sm:p-10">
        <ng-container [ngComponentOutlet]="item.component" />
      </div>
      <div class="flex min-h-11 items-center justify-between gap-2 border-t bg-card px-2">
        <button
          hlmBtn
          variant="ghost"
          size="sm"
          type="button"
          [attr.aria-expanded]="open()"
          [attr.aria-label]="(open() ? 'Hide' : 'Show') + ' the code of ' + item.title"
          (click)="open.set(!open())"
        >
          <ng-icon name="lucideCodeXml" aria-hidden="true" />
          {{ open() ? 'Hide code' : 'Show code' }}
        </button>
        <arc-copy-button [value]="item.code" variant="ghost" size="sm" [ariaLabel]="'Copy the code of ' + item.title" />
      </div>
      @if (open()) {
        <app-code-block class="border-t" [code]="item.code" language="ts" [plain]="true" [limitHeight]="true" />
      }
    </div>
  `,
})
export class ComponentExample {
  /** The case to show. */
  readonly example = input.required<ItemExample>();

  protected readonly open = signal(false);
}
