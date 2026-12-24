import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_CONFIG } from '../site.config';

/** The arc and the name beside it, on one middle line. */
@Component({
  selector: 'app-site-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-2 font-semibold' },
  template: `
    <!-- The box is cut around the arc, so its middle is the middle of the drawing. -->
    <svg viewBox="2 9.5 20 11.5" class="site-logo-mark h-3.5 w-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
      <path d="M3.5 19.5a8.5 8.5 0 0 1 17 0" />
      <path d="M12 19.5v0" />
    </svg>
    {{ site.brandName }}
  `,
})
export class SiteLogo {
  protected readonly site = SITE_CONFIG;
}
