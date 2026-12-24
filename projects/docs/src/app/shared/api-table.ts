import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ApiPart } from '../site-content';

/** Inputs and outputs, grouped by element or directive. */
@Component({
  selector: 'app-api-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 gap-8' },
  template: `
    @for (part of documented(); track part.selector) {
      <div class="min-w-0">
        @if (part.selector) {
          <h3 class="pb-2 font-mono text-sm font-semibold wrap-anywhere">{{ part.selector }}</h3>
        }
        <div
          class="relative overflow-x-auto rounded-lg shadow-panel border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
          tabindex="0"
          role="region"
          [attr.aria-label]="(part.selector || 'Block') + ' inputs and outputs'"
        >
          <table class="w-full min-w-160 text-start text-sm">
            <thead class="border-b border-border text-muted-foreground">
              <tr>
                <th scope="col" class="px-4 py-2 text-start font-medium">Name</th>
                <th scope="col" class="px-4 py-2 text-start font-medium">Type</th>
                <th scope="col" class="px-4 py-2 text-start font-medium">Default</th>
                <th scope="col" class="px-4 py-2 text-start font-medium">Description</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (member of part.members; track member.name) {
                <tr class="align-top">
                  <th scope="row" class="px-4 py-3 text-start font-normal">
                    <code class="font-semibold">{{ member.name }}</code>
                    @if (member.kind !== 'input') {
                      <span class="block text-muted-foreground">{{ member.kind === 'model' ? 'Two-way' : 'Output' }}</span>
                    }
                  </th>
                  <td class="max-w-72 px-4 py-3 wrap-break-word"><code>{{ member.type }}</code></td>
                  <td class="max-w-48 px-4 py-3 wrap-break-word">
                    @if (member.required) {
                      Required
                    } @else if (member.defaultValue) {
                      <code>{{ member.defaultValue }}</code>
                    }
                  </td>
                  <td class="min-w-56 px-4 py-3">@for (part of member.description.split(tick); track $index) {@if ($odd) {<code>{{ part }}</code>} @else {<ng-container>{{ part }}</ng-container>}}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
    @if (plain().length) {
      <p class="max-w-[68ch] text-sm/6 text-muted-foreground">
        No inputs or outputs:
        @for (selector of plain(); track selector; let last = $last) {
          <code class="text-foreground">{{ selector }}</code>{{ last ? '.' : ', ' }}
        }
      </p>
    }
  `,
})
export class ApiTable {
  /** Parts to list. */
  readonly parts = input.required<readonly ApiPart[]>();

  /** Separates code from text in descriptions. */
  protected readonly tick = '`';
  protected readonly documented = computed(() => this.parts().filter((part) => part.members.length));
  protected readonly plain = computed(() => this.parts().filter((part) => !part.members.length).map((part) => part.selector));
}
