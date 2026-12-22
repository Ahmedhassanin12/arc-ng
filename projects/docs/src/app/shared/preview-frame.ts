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
import { ArcSegmented } from '@arc-ng/ui';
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
  imports: [ArcSegmented],
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex flex-wrap items-center gap-2 pb-3">
      <div class="hidden sm:block"><arc-segmented [options]="viewports" [(value)]="viewport" label="Preview width" /></div>
      <arc-segmented [options]="themes" [(value)]="theme" label="Preview theme" />
      <ng-content />
    </div>
    <div class="overflow-x-auto rounded-lg border bg-muted">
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
    { value: 'desktop' as const, label: 'Desktop' },
    { value: 'tablet' as const, label: 'Tablet' },
    { value: 'mobile' as const, label: 'Mobile' },
  ];
  protected readonly themes = [
    { value: 'light' as const, label: 'Light' },
    { value: 'dark' as const, label: 'Dark' },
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
