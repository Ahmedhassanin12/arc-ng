import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMaximize2, lucideMonitor, lucideMoon, lucidePilcrowLeft, lucidePilcrowRight, lucideSmartphone, lucideSun, lucideTablet } from '@ng-icons/lucide';
import { ThemeService } from '../theme.service';
import { PreviewAddress } from './preview-address';
import { openScreen } from './template-screens';

type Viewport = 'desktop' | 'tablet' | 'mobile';

const WIDTHS: Readonly<Record<Viewport, number | null>> = { desktop: null, tablet: 768, mobile: 390 };

/**
 * Live preview in its own frame, so screen size rules, menus and dialogs behave as
 * they would in an app. The visitor can change its width and theme.
 */
@Component({
  selector: 'app-preview-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon, PreviewAddress],
  providers: [
    provideIcons({ lucideMaximize2, lucideMonitor, lucideMoon, lucidePilcrowLeft, lucidePilcrowRight, lucideSmartphone, lucideSun, lucideTablet }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex min-h-9 flex-wrap items-center justify-end gap-1 pointer-coarse:min-h-11">
      <div class="me-auto min-w-0 empty:hidden max-sm:basis-full"><ng-content select="[frameTools]" /></div>
      <div class="hidden gap-1 sm:flex" role="group" aria-label="Preview width">
        @for (option of viewports; track option.value) {
          <button
            hlmBtn
            variant="ghost"
            size="icon"
            type="button"
            [class]="viewport() === option.value ? 'bg-accent' : 'text-muted-foreground'"
            [attr.aria-label]="option.label"
            [attr.aria-pressed]="viewport() === option.value"
            [title]="option.label"
            (click)="viewport.set(option.value)"
          >
            <ng-icon [name]="option.icon" aria-hidden="true" />
          </button>
        }
      </div>
      <span class="mx-1 hidden h-5 border-s border-border sm:block"></span>
      <button
        hlmBtn
        variant="ghost"
        size="icon"
        type="button"
        class="text-muted-foreground"
        [attr.aria-label]="'Show the preview in ' + (theme() === 'dark' ? 'light' : 'dark') + ' mode'"
        [title]="theme() === 'dark' ? 'Light mode' : 'Dark mode'"
        (click)="theme.set(theme() === 'dark' ? 'light' : 'dark')"
      >
        <ng-icon [name]="theme() === 'dark' ? 'lucideSun' : 'lucideMoon'" aria-hidden="true" />
      </button>
      <button
        hlmBtn
        variant="ghost"
        size="icon"
        type="button"
        class="text-muted-foreground"
        [attr.aria-label]="'Show the preview from ' + (direction() === 'rtl' ? 'left to right' : 'right to left')"
        [title]="direction() === 'rtl' ? 'Left to right' : 'Right to left'"
        (click)="direction.set(direction() === 'rtl' ? 'ltr' : 'rtl')"
      >
        <ng-icon [name]="direction() === 'rtl' ? 'lucidePilcrowRight' : 'lucidePilcrowLeft'" aria-hidden="true" />
      </button>
      <a
        hlmBtn
        variant="ghost"
        size="icon"
        class="text-muted-foreground"
        target="_blank"
        aria-label="Open the preview in a new tab"
        title="Open in a new tab"
        [href]="'/preview/' + name()"
      >
        <ng-icon name="lucideMaximize2" aria-hidden="true" />
      </a>
    </div>
    <div class="mt-3 overflow-x-auto rounded-lg border border-border bg-muted">
      <!--
        A new frame for each preview. Opening another page in the same frame adds a step to the history,
        and the Back button would change the preview but not the page around it.
      -->
      @for (preview of [name()]; track preview) {
        <iframe
          #frame
          [appPreview]="preview"
          [appPreviewScreen]="screen()"
          [title]="'Live preview: ' + title()"
          class="mx-auto block w-full"
          [class.bg-background]="fixedHeight()"
          [class.border-x]="width()"
          [style.max-width.px]="width()"
          [style.height.px]="height()"
          (load)="connect()"
        ></iframe>
      }
    </div>
  `,
})
export class PreviewFrame {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly site = inject(ThemeService);
  /** Missing for a moment, before the first frame and between two previews. */
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');
  private readonly loaded = signal(0);
  private readonly contentHeight = signal(0);
  private observer: ResizeObserver | null = null;

  /** Name of the component, block or template to show. */
  readonly name = input.required<string>();
  /** Title announced for the frame. */
  readonly title = input.required<string>();
  /** Screen of a template to open. */
  readonly screen = input<string>();
  /** Height reserved before the preview has loaded, in pixels. */
  readonly minHeight = input(416);
  /** Keeps the reserved height and scrolls inside, for full pages. */
  readonly fixedHeight = input(false);

  protected readonly viewports = [
    { value: 'desktop' as const, label: 'Full width', icon: 'lucideMonitor' },
    { value: 'tablet' as const, label: 'Tablet', icon: 'lucideTablet' },
    { value: 'mobile' as const, label: 'Phone', icon: 'lucideSmartphone' },
  ];
  protected readonly viewport = signal<Viewport>('desktop');
  protected readonly theme = linkedSignal<'light' | 'dark'>(() => (this.site.dark() ? 'dark' : 'light'));
  protected readonly direction = signal<'ltr' | 'rtl'>('ltr');
  protected readonly width = computed(() => WIDTHS[this.viewport()]);
  protected readonly height = computed(() =>
    this.fixedHeight() ? this.minHeight() : Math.max(this.minHeight(), this.contentHeight()),
  );

  constructor() {
    if (!this.isBrowser) return;
    effect(() => {
      this.loaded();
      const dark = this.theme() === 'dark';
      // The root element does not exist for a moment while the frame loads.
      this.document()?.documentElement?.classList.toggle('dark', dark);
    });
    effect(() => {
      this.loaded();
      const page = this.document()?.documentElement;
      page?.classList.add('site-preview');
      page?.setAttribute('dir', this.direction());
    });
    effect(() => {
      const screen = this.screen();
      if (this.loaded() && screen) this.show(screen);
    });
    // A prerendered frame can finish loading before the app starts.
    effect(() => {
      this.frame();
      if (this.document()?.readyState === 'complete') this.connect();
    });
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
  }

  /** Opens a screen again, after the visitor went to another one inside the app. */
  show(screen: string): void {
    const frame = this.frame()?.nativeElement;
    if (frame && this.loaded()) openScreen(frame, screen);
  }

  protected connect(): void {
    const body = this.document()?.body;
    // A new frame starts with an empty page. Measuring it would make the preview jump.
    if (!body || body.ownerDocument.URL === 'about:blank') return;
    // The site keeps room for a scrollbar. A preview that grows with its content has none.
    if (!this.fixedHeight()) body.ownerDocument.documentElement.style.scrollbarGutter = 'auto';
    this.observer?.disconnect();
    // The frame has its own observer: one from this page would warn when both change at once.
    const FrameObserver = (body.ownerDocument.defaultView as (Window & typeof globalThis) | null)?.ResizeObserver ?? ResizeObserver;
    this.observer = new FrameObserver(() =>
      // In the next frame, because resizing the frame can resize its content again.
      requestAnimationFrame(() => {
        // A frame that was replaced has no height any more.
        if (body.ownerDocument.defaultView) this.contentHeight.set(body.offsetHeight);
      }),
    );
    this.observer.observe(body);
    this.loaded.update((count) => count + 1);
  }

  private document(): Document | null {
    return this.frame()?.nativeElement.contentDocument ?? null;
  }
}
