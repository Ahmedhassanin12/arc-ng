import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HlmButtonImports, HlmComboboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-combobox-async-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmComboboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-combobox class="w-64" [filter]="keepAll" [search]="search()" (searchChange)="load($event)">
      <hlm-combobox-input aria-label="Repository" placeholder="Search repositories" />
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-status>
          @switch (state()) {
            @case ('loading') {
              Searching…
            }
            @case ('error') {
              <span class="text-danger">The search failed.</span>
              <button hlmBtn size="sm" variant="outline" type="button" (click)="retry()">Try again</button>
            }
            @default {
              @if (!search().trim()) {
                Type a repository name.
              } @else if (!results().length) {
                No repository matches.
              }
            }
          }
        </hlm-combobox-status>
        <hlm-combobox-list aria-label="Repositories">
          @for (name of results(); track name) {
            <hlm-combobox-item [value]="name">{{ name }}</hlm-combobox-item>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox>
  `,
})
export class ComboboxAsyncExample {
  protected readonly search = signal('');
  protected readonly results = signal<string[]>([]);
  protected readonly state = signal<'idle' | 'loading' | 'error'>('idle');
  /** The server has already filtered, so every result is shown. */
  protected readonly keepAll = () => true;

  private _request = 0;
  private _timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this._timer));
  }

  /** Stands in for your request. Type "error" to see how a failure looks. */
  protected load(search: string) {
    this.search.set(search);
    clearTimeout(this._timer);
    const request = ++this._request;
    this.results.set([]);
    if (!search.trim()) return this.state.set('idle');

    this.state.set('loading');
    this._timer = setTimeout(() => {
      // An answer to an older search is dropped.
      if (request !== this._request) return;
      if (search === 'error') return this.state.set('error');
      this.state.set('idle');
      this.results.set(
        ['arc-ng', 'arc-docs', 'billing-api', 'design-tokens', 'mobile-app'].filter((name) =>
          name.includes(search.toLowerCase()),
        ),
      );
    }, 600);
  }

  protected retry() {
    this.load(this.search() === 'error' ? 'arc' : this.search());
  }
}
