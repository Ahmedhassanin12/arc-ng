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
import { DomSanitizer } from '@angular/platform-browser';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMaximize2, lucideMonitor, lucideMoon, lucideSmartphone, lucideSun, lucideTablet } from '@ng-icons/lucide';
import { ThemeService } from '../theme.service';

type Viewport = 'desktop' | 'tablet' | 'mobile';

const WIDTHS: Readonly<Record<Viewport, number | null>> = { desktop: null, tablet: 768, mobile: 390 };

/**
 * Live preview in its own frame, so screen size rules, menus and dialogs behave as
 * they would in an app. The visitor can change its width and theme.
 */
@Component({
  selector: 'app-preview-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [
    provideIcons({ lucideMaximize2, lucideMonitor, lucideMoon, lucideSmartphone, lucideSun, lucideTablet }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex h-9 items-center justify-end gap-1 pointer-coarse:h-11">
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
      <span class="mx-1 hidden h-5 border-s sm:block"></span>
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
    <div class="mt-3 overflow-x-auto rounded-lg border bg-muted">
      <iframe
        #frame
        [src]="src()"
        [title]="'Live preview: ' + title()"
        loading="lazy"
        class="mx-auto block w-full bg-background"
        [class.border-x]="width()"
        [style.max-width.px]="width()"
        [style.height.px]="height()"
        (load)="connect()"
      ></iframe>
    </div>
  `,
})
export class PreviewFrame {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly site = inject(ThemeService);
  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  private readonly loaded = signal(0);
  private readonly contentHeight = signal(0);
  private observer: ResizeObserver | null = null;

  /** Name of the component, block or template to show. */
  readonly name = input.required<string>();
  /** Title announced for the frame. */
  readonly title = input.required<string>();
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
  protected readonly width = computed(() => WIDTHS[this.viewport()]);
  protected readonly height = computed(() =>
    this.fixedHeight() ? this.minHeight() : Math.max(this.minHeight(), this.contentHeight()),
  );
  // The name comes from our own routes, which only know registry names.
  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`/preview/${encodeURIComponent(this.name())}`),
  );

  constructor() {
    if (!this.isBrowser) return;
    effect(() => {
      this.loaded();
      const dark = this.theme() === 'dark';
      // The root element does not exist for a moment while the frame loads.
      this.document()?.documentElement?.classList.toggle('dark', dark);
    });
    // A prerendered frame can finish loading before the app starts.
    effect(() => {
      this.frame();
      if (this.document()?.readyState === 'complete') this.connect();
    });
    inject(DestroyRef).onDestroy(() => this.observer?.disconnect());
  }

  protected connect(): void {
    const body = this.document()?.body;
    if (!body) return;
    // The site keeps room for a scrollbar. A preview that grows with its content has none.
    if (!this.fixedHeight()) body.ownerDocument.documentElement.style.scrollbarGutter = 'auto';
    this.observer?.disconnect();
    this.observer = new ResizeObserver(() =>
      // In the next frame, because resizing the frame can resize its content again.
      requestAnimationFrame(() => this.contentHeight.set(body.offsetHeight)),
    );
    this.observer.observe(body);
    this.loaded.update((count) => count + 1);
  }

  private document(): Document | null {
    return this.frame().nativeElement.contentDocument;
  }
}
