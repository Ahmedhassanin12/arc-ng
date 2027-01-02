import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmInputImports, HlmSkeletonImports } from '@arc-ng/ui';

export type NewsletterStatus = 'idle' | 'sending' | 'sent' | 'failed';

export interface FooterLinkItem {
  readonly label: string;
  readonly href: string;
}

export interface FooterLinkGroup {
  readonly title: string;
  readonly links: readonly FooterLinkItem[];
}

export interface FooterLinkClick {
  readonly link: FooterLinkItem;
  readonly event: Event;
}

/** Written for the website only, to show what the Pro block looks like. It shares no code with it. */
@Component({
  selector: 'app-demo-cta-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmInputImports, HlmSkeletonImports],
  host: { class: '@container block' },
  template: `
    @if (loading()) {
      <hlm-skeleton class="h-96 rounded-xl" />
    } @else {
      <div class="overflow-hidden rounded-xl bg-card">
        @if (ctaHeadline(); as words) {
          <div class="scene-sky relative isolate grid justify-items-center gap-5 overflow-hidden px-5 pt-20 text-center">
            <div class="scene-world absolute inset-x-[-60%] top-[calc(100%-11cqi)] aspect-square [--scene-ground:var(--card)]" aria-hidden="true"></div>
            <h2 class="max-w-2xl text-banner font-semibold text-balance">{{ words }}</h2>
            <p class="max-w-lg text-base/7">{{ ctaDescription() }}</p>
            <div class="relative mt-2 mb-24 space-x-4 font-medium">
              <button type="button" class="raised-brand min-h-12 cursor-pointer rounded-lg px-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" (click)="primaryClick.emit()">{{ ctaPrimaryLabel() }}</button>
              @if (ctaSecondaryLabel(); as label) {
                <button type="button" class="raised-ink min-h-12 cursor-pointer rounded-lg px-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" (click)="secondaryClick.emit()">{{ label }}</button>
              }
            </div>
            <div class="h-[11cqi]"></div>
          </div>
        }
        <div class="flex flex-wrap gap-12 p-7">
          <div class="me-auto w-80 max-w-full">
            <b class="text-title font-semibold">{{ brandName() }}</b>
            <p class="mt-1 text-base/6 text-muted-foreground">{{ brandSummary() }}</p>
            @if (showNewsletter()) {
              <form class="mt-5 h-24 text-sm" novalidate (submit)="send($event)">
                @if (newsletterStatus() === 'sent') {
                  <p class="text-success" role="status">Done. The next one goes to {{ address() }}.</p>
                } @else {
                  <label class="grid gap-2">{{ newsletterHeading() }}
                    <span class="flex gap-2">
                      <input hlmInput type="email" autocomplete="email" [placeholder]="newsletterPlaceholder()" [attr.aria-invalid]="wrong() || null" [value]="address()" (input)="address.set($any($event.target).value); wrong.set(false)" />
                      <button hlmBtn type="submit" class="raised-brand">Subscribe</button>
                    </span>
                  </label>
                  <p class="mt-1 text-danger" role="alert">{{ wrong() ? 'Enter an email address like you@company.com.' : '' }}</p>
                }
              </form>
            }
          </div>
          @for (column of columns(); track column.title) {
            <nav class="text-base" [attr.aria-label]="column.title">
              <b class="text-sm font-semibold">{{ column.title }}</b>
              @for (link of column.links; track link.label) {
                <a [class]="'mt-2 block ' + anchor" [href]="link.href" (click)="linkClick.emit({ link, event: $event })">{{ link.label }}</a>
              }
            </nav>
          }
        </div>
        <p class="mx-7 flex flex-wrap gap-5 border-t border-border py-5 text-sm text-muted-foreground">
          <span class="me-auto">{{ copyright() ?? '© ' + brandName() }}</span>
          @for (link of legalLinks(); track link.label) {
            <a [class]="anchor" [href]="link.href" (click)="linkClick.emit({ link, event: $event })">{{ link.label }}</a>
          }
        </p>
      </div>
    }
  `,
})
export class DemoCtaFooter {
  readonly ctaHeadline = input<string>();
  readonly ctaDescription = input<string>();
  readonly ctaPrimaryLabel = input('Start free trial');
  readonly ctaSecondaryLabel = input<string>();
  readonly brandName = input.required<string>();
  readonly brandSummary = input<string>();
  readonly columns = input<readonly FooterLinkGroup[]>([]);
  readonly legalLinks = input<readonly FooterLinkItem[]>([]);
  readonly copyright = input<string>();
  readonly showNewsletter = input(true);
  readonly newsletterHeading = input('Product updates');
  readonly newsletterPlaceholder = input('you@company.com');
  readonly loading = input(false);
  readonly newsletterStatus = model<NewsletterStatus>('idle');
  readonly primaryClick = output<void>();
  readonly secondaryClick = output<void>();
  readonly newsletterSubmit = output<string>();
  readonly linkClick = output<FooterLinkClick>();

  protected readonly anchor = 'rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-2.5';
  protected readonly address = signal('');
  protected readonly wrong = signal(false);

  protected send(event: Event): void {
    event.preventDefault();
    const ok = /^\S+@\S+\.\S+$/.test(this.address().trim());
    this.wrong.set(!ok);
    if (ok) this.newsletterSubmit.emit(this.address().trim());
  }
}
