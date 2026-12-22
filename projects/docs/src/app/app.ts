import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  host: { class: 'block min-h-dvh bg-background text-foreground' },
})
export class App {
  // Created here so the theme follows the system on every page, previews included.
  protected readonly theme = inject(ThemeService);
}
