import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlockPreview } from '../block-preview';
import { ComponentPreview } from '../component-preview';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';

const SCENES = [
  { name: 'kanban-board', hint: 'Drag a card to another column.', cell: 'md:col-span-2 xl:col-span-4', room: 'min-h-144' },
  { name: 'agent-steps', hint: 'Allow the last step, or refuse it.', cell: 'xl:col-span-2', room: 'min-h-120' },
  { name: 'message-list', hint: 'Choose Try again to get an answer.', cell: 'xl:col-span-3', room: 'min-h-120' },
  { name: 'bar-chart-card', hint: 'Point at a month to read it.', cell: 'max-md:hidden xl:col-span-3', room: 'min-h-120' },
  { name: 'command', hint: 'Type, then use the arrow keys.', cell: 'xl:col-span-2', room: 'min-h-96' },
  { name: 'date-range-picker', hint: 'Pick two days.', cell: 'max-md:hidden xl:col-span-2', room: 'min-h-96' },
  { name: 'file-upload', hint: 'Drop a file. It stays in your browser.', cell: 'max-md:hidden xl:col-span-2', room: 'min-h-96' },
].flatMap(({ name, ...scene }) => {
  const item = findItem(name);
  return item ? [{ item, ...scene }] : [];
});

/** Seven working pieces of a product in one panel, each with something to do. Phones show four. */
@Component({
  selector: 'app-live-scenes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, ComponentPreview, RouterLink, TierBadge],
  host: { class: 'site-scene block overflow-clip rounded-xl border border-border shadow-panel' },
  template: `
    <!-- Each cell draws its own end and bottom line. The outer ones are cut off by the panel. -->
    <ul class="-me-px -mb-px grid md:grid-cols-2 xl:grid-cols-6">
      @for (scene of scenes; track scene.item.name) {
        <li class="flex min-w-0 flex-col border-e border-b border-border p-4 sm:p-6" [class]="scene.cell">
          <h3 class="flex items-center gap-2 text-base font-semibold">
            <a [routerLink]="path(scene.item)" class="site-link">{{ scene.item.title }}</a>
            @if (scene.item.tier === 'pro') {
              <app-tier-badge tier="pro" />
            }
          </h3>
          <p class="mt-1 mb-5 text-sm text-muted-foreground">{{ scene.hint }}</p>
          @defer (on viewport; hydrate on viewport) {
            <div class="min-w-0">
              @if (scene.item.kind === 'block') {
                <app-block-preview [slug]="scene.item.name" />
              } @else {
                <app-component-preview [name]="scene.item.name" />
              }
            </div>
          } @placeholder {
            <div [class]="scene.room"></div>
          }
        </li>
      }
    </ul>
  `,
})
export class LiveScenes {
  protected readonly scenes = SCENES;
  protected readonly path = itemPath;
}
