import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { CodeBlock } from '../shared/code-block';
import { PageHeader } from '../shared/page-header';
import type { SitePage } from '../site-content';
import { NotFound } from './not-found';

/** A page written in Markdown in `projects/docs/content/pages`. */
@Component({
  selector: 'app-content-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, NotFound, PageHeader, RouterLink],
  template: `
    @if (page(); as page) {
      @if (!guide()) {
        <app-page-header [title]="page.title" [text]="page.description">
          <a target="_blank" rel="noopener" [href]="markdownPath()" class="site-link text-sm">View as Markdown</a>
        </app-page-header>
      }
      <div class="flex gap-10" [class.site-container]="!guide()">
        <article class="min-w-0 flex-1 py-10" (click)="followLink($event)">
          @if (guide()) {
            <header class="mb-10 max-w-[68ch]">
              <h1 class="text-display font-semibold">{{ page.title }}</h1>
              <p class="mt-2 text-base/7 text-muted-foreground">{{ page.description }}</p>
              <a target="_blank" rel="noopener" [href]="markdownPath()" class="site-link mt-4 inline-block text-sm">View as Markdown</a>
            </header>
          }
          <div class="grid max-w-3xl gap-4">
            @for (section of page.sections; track $index) {
              @switch (section.kind) {
                @case ('h2') {
                  <h2 [id]="section.id" class="mt-6 scroll-mt-32 lg:scroll-mt-20 text-title font-semibold first:mt-0">{{ section.text }}</h2>
                }
                @case ('h3') {
                  <h3 [id]="section.id" class="mt-2 scroll-mt-32 lg:scroll-mt-20 text-base font-semibold">{{ section.text }}</h3>
                }
                @case ('code') {
                  <app-code-block [code]="section.code" [language]="section.language" />
                }
                @case ('html') {
                  <div class="site-prose min-w-0" [innerHTML]="section.html"></div>
                }
              }
            }
          </div>
        </article>
        @if (guide() && headings().length > 1) {
          <nav aria-label="On this page" class="sticky top-14 hidden h-fit w-48 shrink-0 py-12 text-sm xl:block">
            <h2 class="font-medium">On this page</h2>
            <ul class="mt-3 grid gap-2">
              @for (heading of headings(); track heading.id) {
                <li><a [routerLink]="[]" [fragment]="heading.id" class="site-nav-link">{{ heading.text }}</a></li>
              }
            </ul>
          </nav>
        }
      </div>
    } @else {
      <app-not-found />
    }
  `,
})
export class ContentPage {
  private readonly router = inject(Router);

  /** Page content, loaded by the route. */
  readonly page = input<SitePage | null>(null);
  /** Address of the page, without the first slash. */
  readonly address = input.required<string>();
  /** Part of the documentation, which has its own frame and a list of headings. */
  readonly guide = input(false);

  protected readonly markdownPath = computed(() => `/${this.address()}.md`);
  protected readonly headings = computed(() => 
    (this.page()?.sections ?? []).flatMap((section) => (section.kind === 'h2' ? [{ id: section.id, text: section.text }] : [])),
  );

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const page = this.page();
      if (page) meta.updateTag({ name: 'description', content: page.description });
    });
  }

  /** Links inside written text are plain HTML. This opens the ones to our own pages without a reload. */
  protected followLink(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const href = (event.target as Element).closest('.site-prose a')?.getAttribute('href');
    if (!href?.startsWith('/') || /\.(md|txt)$/.test(href)) return;
    event.preventDefault();
    void this.router.navigateByUrl(href);
  }
}
