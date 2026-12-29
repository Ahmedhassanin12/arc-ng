import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-scrolling-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="Overview" class="w-full max-w-xs">
      <hlm-paginated-tabs-list aria-label="Project">
        @for (section of sections; track section) {
          <button [hlmTabsTrigger]="section" type="button">{{ section }}</button>
        }
      </hlm-paginated-tabs-list>
      @for (section of sections; track section) {
        <p [hlmTabsContent]="section" class="mt-3 min-h-10 text-sm">{{ section }} of this project.</p>
      }
    </hlm-tabs>
  `,
})
export class TabsScrollingExample {
  protected readonly sections = ['Overview', 'Activity', 'Members', 'Invoices', 'Integrations', 'Settings'];
}
