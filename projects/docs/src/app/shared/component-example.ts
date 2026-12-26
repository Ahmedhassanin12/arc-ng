import { Dir } from '@angular/cdk/bidi';
import { OverlayContainer } from '@angular/cdk/overlay';
import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { ArcCopyButton, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCodeXml, lucideMoon, lucidePilcrowLeft, lucidePilcrowRight, lucideSun } from '@ng-icons/lucide';
import type { ItemExample } from '../site-content';
import { ThemeService } from '../theme.service';
import { ArabicText } from './arabic/arabic-text';
import { CodeBlock } from './code-block';

/** One case of a component or block: what it is for, the live result, and its code. */
@Component({
  selector: 'app-component-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, CodeBlock, Dir, HlmButtonImports, NgComponentOutlet, NgIcon],
  providers: [provideIcons({ lucideCodeXml, lucideMoon, lucidePilcrowLeft, lucidePilcrowRight, lucideSun })],
  host: { class: 'block min-w-0' },
  template: `
    @let item = example();
    <h4 [id]="item.id" class="scroll-mt-32 lg:scroll-mt-20 text-sm font-semibold">{{ item.title }}</h4>
    <p class="mt-1 max-w-[68ch] text-sm/6 text-muted-foreground">{{ item.text }}</p>
    <div class="mt-3 overflow-hidden rounded-lg border border-border">
      <div
        class="site-preview min-w-0 text-foreground"
        [class]="(differs() ? theme() + ' ' : '') + (wide() ? 'bg-muted p-4 sm:p-6' : 'flex min-h-48 items-center justify-center overflow-x-auto bg-background p-6 sm:p-10')"
        [dir]="direction()"
        (pointerenter)="dressOverlays()"
        (focusin)="dressOverlays()"
      >
        <ng-container [ngComponentOutlet]="item.component" />
      </div>
      <div class="flex min-h-11 items-center gap-1 border-t border-border bg-card px-2">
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
        <button
          hlmBtn
          variant="ghost"
          size="icon-sm"
          type="button"
          class="ms-auto text-muted-foreground"
          [attr.aria-label]="'Show ' + item.title + ' in ' + (theme() === 'dark' ? 'light' : 'dark') + ' mode'"
          [title]="theme() === 'dark' ? 'Light mode' : 'Dark mode'"
          (click)="theme.set(theme() === 'dark' ? 'light' : 'dark')"
        >
          <ng-icon [name]="theme() === 'dark' ? 'lucideSun' : 'lucideMoon'" aria-hidden="true" />
        </button>
        <button
          hlmBtn
          variant="ghost"
          size="icon-sm"
          type="button"
          class="text-muted-foreground"
          [attr.aria-label]="'Show ' + item.title + (direction() === 'rtl' ? ' from left to right' : ' from right to left')"
          [title]="direction() === 'rtl' ? 'Left to right' : 'Right to left'"
          (click)="direction.set(direction() === 'rtl' ? 'ltr' : 'rtl')"
        >
          <ng-icon [name]="direction() === 'rtl' ? 'lucidePilcrowRight' : 'lucidePilcrowLeft'" aria-hidden="true" />
        </button>
        <arc-copy-button [value]="item.code" variant="ghost" size="sm" [ariaLabel]="'Copy the code of ' + item.title" />
      </div>
      @if (open()) {
        @if (item.needs.length) {
          <p class="border-t border-border bg-card px-4 py-3 text-sm/6 text-muted-foreground">
            Also needs
            @for (command of item.needs; track command; let last = $last) {
              <code class="text-foreground">{{ command }}</code>{{ last ? '.' : ' and ' }}
            }
          </p>
        }
        <app-code-block class="border-t border-border" [code]="item.code" language="ts" [plain]="true" [limitHeight]="true" />
      }
    </div>
  `,
})
export class ComponentExample {
  private readonly site = inject(ThemeService);
  private readonly overlays = inject(OverlayContainer);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  /** The case to show. */
  readonly example = input.required<ItemExample>();
  /** Gives the case the full width, for blocks. */
  readonly wide = input(false);

  protected readonly open = signal(false);
  protected readonly theme = linkedSignal<'light' | 'dark'>(() => (this.site.dark() ? 'dark' : 'light'));
  protected readonly direction = signal<'ltr' | 'rtl'>('ltr');
  /** Only then has the example a theme of its own. Otherwise it looks like the page, also before this code has loaded. */
  protected readonly differs = computed(() => (this.theme() === 'dark') !== this.site.dark());

  constructor() {
    const arabic = inject(ArabicText);
    effect(() => {
      if (this.direction() === 'rtl') void arabic.start();
    });
    inject(DestroyRef).onDestroy(() => {
      if (typeof document !== 'undefined') this.undressOverlays();
    });
  }

  /** Menus and dialogs open outside the example, so they get its theme before they do. */
  protected dressOverlays(): void {
    const { classList } = this.overlays.getContainerElement();
    classList.toggle('dark', this.differs() && this.theme() === 'dark');
    classList.toggle('light', this.differs() && this.theme() === 'light');
    if (!this.differs()) return;
    this.document.addEventListener('pointerover', this.onElsewhere);
    this.document.addEventListener('focusin', this.onElsewhere);
  }

  /** The site's own menus share the container, so it gets the page's theme back once the visitor is elsewhere. */
  private readonly onElsewhere = (event: Event): void => {
    const container = this.overlays.getContainerElement();
    // An open menu of the example keeps its theme until it closes.
    if (container.childElementCount || this.host.contains(event.target as Node)) return;
    this.undressOverlays();
  };

  private undressOverlays(): void {
    this.document.removeEventListener('pointerover', this.onElsewhere);
    this.document.removeEventListener('focusin', this.onElsewhere);
    this.overlays.getContainerElement().classList.remove('light', 'dark');
  }
}
