import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { PlanComparison } from '../shared/plan-comparison';
import { Plans } from '../shared/plans';

const FAQ: readonly FaqEntry[] = [
  { question: 'Is this a subscription?', answer: 'No. You pay once. The code stays in your project, and later updates are included.' },
  {
    question: 'Can I use it in client and commercial projects?',
    answer: 'Yes, both the free and the Pro parts.',
    link: { label: 'Licensing', path: '/licensing' },
  },
  {
    question: 'How do I install Pro blocks?',
    answer: 'You get a licence key. Run npx arc-ng login with the key once, and every Pro block installs like a free one.',
    link: { label: 'Installation guide', path: '/docs' },
  },
  {
    question: 'Which plan do we need?',
    answer: 'Personal is for one developer. If two to ten developers work with the code, choose Team.',
  },
  { question: 'Can I get my money back?', answer: 'See the refund page for the conditions.', link: { label: 'Refunds', path: '/refunds' } },
];

@Component({
  selector: 'app-pricing-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqList, PlanComparison, Plans, RouterLink],
  template: `
    <div class="site-container grid gap-20 py-10 lg:py-14">
      <section>
        <header class="mb-8 max-w-[68ch]">
          <h1 class="text-figure font-semibold">Pricing</h1>
          <p class="mt-2 text-base/7 text-muted-foreground">Start free. Pay once if you need the bigger blocks and the templates.</p>
        </header>
        <app-plans />
      </section>

      <section aria-labelledby="compare" class="max-w-4xl">
        <h2 id="compare" class="mb-4 text-title font-semibold">What is included</h2>
        <app-plan-comparison />
      </section>

      <section aria-labelledby="licence" class="max-w-[68ch]">
        <h2 id="licence" class="text-title font-semibold">Licence in short</h2>
        <ul class="mt-4 list-disc space-y-2 ps-5 text-base/7">
          <li>The free parts are under the MIT licence.</li>
          <li>Personal covers one developer, Team up to 10 in the same company.</li>
          <li>Both cover commercial projects, and you can change the code.</li>
        </ul>
        <p class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-base">
          <a routerLink="/licensing" class="site-link">Licensing</a>
          <a routerLink="/refunds" class="site-link">Refund policy</a>
        </p>
      </section>

      <section aria-labelledby="faq" class="max-w-4xl">
        <h2 id="faq" class="mb-4 text-title font-semibold">Questions</h2>
        <app-faq-list [entries]="faq" />
      </section>
    </div>
  `,
})
export class PricingPage {
  protected readonly faq = FAQ;
}
