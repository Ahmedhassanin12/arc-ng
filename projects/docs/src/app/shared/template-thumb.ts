import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/** A template running at desktop size, scaled down to a picture. */
@Component({
  selector: 'app-template-thumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'site-thumb block aspect-16/10 bg-background', inert: '', 'aria-hidden': 'true' },
  styles: ':host { --site-thumb-width: 80rem !important; }',
  template: `<iframe [src]="src()" title="" loading="lazy" tabindex="-1" class="h-200" scrolling="no"></iframe>`,
})
export class TemplateThumb {
  private readonly sanitizer = inject(DomSanitizer);

  /** Template name. */
  readonly name = input.required<string>();

  protected readonly src = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(`/preview/${encodeURIComponent(this.name())}`),
  );
}
