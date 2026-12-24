import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { openScreen } from './template-screens';

/** A template running at desktop size, scaled down to a picture. */
@Component({
  selector: 'app-template-thumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'site-thumb block aspect-16/10 bg-background', inert: '', 'aria-hidden': 'true' },
  styles: ':host { --site-thumb-width: 80rem !important; }',
  template: `<iframe #frame (load)="show()" [src]="src()" title="" loading="lazy" tabindex="-1" class="h-200" scrolling="no"></iframe>`,
})
export class TemplateThumb {
  private readonly sanitizer = inject(DomSanitizer);

  /** Template name. */
  readonly name = input.required<string>();
  /** Screen to show, when it is not the first one. */
  readonly screen = input<string>();

  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');

  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`/preview/${encodeURIComponent(this.name())}`),
  );

  constructor() {
    // A prerendered frame can finish loading before the site starts.
    afterRenderEffect(() => {
      const page = this.frame().nativeElement.contentDocument;
      if (page?.readyState === 'complete' && page.body?.childElementCount) this.show();
    });
  }

  protected show(): void {
    this.frame().nativeElement.contentDocument?.documentElement.classList.add('site-picture');
    const screen = this.screen();
    if (screen) openScreen(this.frame().nativeElement, screen);
  }
}
