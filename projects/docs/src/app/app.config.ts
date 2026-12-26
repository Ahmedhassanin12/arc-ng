import { DOCUMENT, ViewportScroller } from '@angular/common';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
    ),
    provideAppInitializer(() => {
      const window = inject(DOCUMENT).defaultView;
      // Links to a heading stop below the sticky bars. The router ignores the headings' own `scroll-mt-32 lg:scroll-mt-20`.
      inject(ViewportScroller).setOffset(() => [0, window?.matchMedia('(min-width: 64rem)').matches ? 80 : 128]);
    }),
    provideClientHydration(withEventReplay()),
  ],
};
