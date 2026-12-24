import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideMinus } from '@ng-icons/lucide';
import { SITE_COUNTS } from '../site-data';

const COUNTS = SITE_COUNTS;

const ROWS: readonly { readonly label: string; readonly free: string | boolean; readonly pro: string | boolean }[] = [
  { label: 'Components', free: `All ${COUNTS.components}`, pro: `All ${COUNTS.components}` },
  { label: 'Blocks', free: `${COUNTS.freeBlocks} of ${COUNTS.blocks}`, pro: `All ${COUNTS.blocks}` },
  { label: 'Full-page templates', free: false, pro: `All ${COUNTS.templates}` },
  { label: 'Install command and updates', free: true, pro: true },
  { label: 'MCP server for AI agents', free: 'Free blocks', pro: 'All blocks and templates' },
  { label: 'Commercial projects', free: true, pro: true },
  { label: 'Licence', free: 'MIT', pro: 'Pro, per developer or team' },
  { label: 'Price', free: 'Nothing', pro: 'Paid once' },
];

/** What is free and what Pro adds. Counts come from the registry. */
@Component({
  selector: 'app-plan-comparison',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck, lucideMinus })],
  host: { class: 'block' },
  template: `
    <table class="w-full table-fixed text-sm/6 sm:text-base/7">
      <thead>
        <tr class="border-b border-border">
          <td class="w-2/5"></td>
          <th scope="col" class="py-3 pe-4 text-start font-semibold">Free</th>
          <th scope="col" class="py-3 text-start font-semibold">Pro</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows; track row.label) {
          <tr class="border-b border-border align-top">
            <th scope="row" class="py-3 pe-4 text-start font-normal text-muted-foreground">{{ row.label }}</th>
            @for (value of [row.free, row.pro]; track $index) {
              <td class="py-3 pe-4">
                @if (value === true) {
                  <ng-icon name="lucideCheck" class="icon-5 align-middle" aria-hidden="true" /><span class="sr-only">Included</span>
                } @else if (value === false) {
                  <ng-icon name="lucideMinus" class="icon-5 align-middle icon-muted-foreground" aria-hidden="true" /><span class="sr-only"
                    >Not included</span
                  >
                } @else {
                  {{ value }}
                }
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class PlanComparison {
  protected readonly rows = ROWS;
}
