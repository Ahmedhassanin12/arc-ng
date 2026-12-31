import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FaqList, type FaqEntry } from '../shared/faq-list';
import { PageHeader } from '../shared/page-header';
import { PlanComparison } from '../shared/plan-comparison';
import { Plans } from '../shared/plans';
import { SITE_COUNTS } from '../site-data';

const FAQ: readonly FaqEntry[] = [
  {
    question: 'Is Arc-NG Pro on sale right now?',
    answer: 'No. Arc-NG Pro is in development while we validate demand and gather feedback from Angular developers. No payment is required today.',
    link: { label: 'Explore Pro and early access', path: '/pro' },
  },
  {
    question: 'Can I use Arc-NG Free in commercial projects?',
    answer: `Yes. All ${SITE_COUNTS.components} components, ${SITE_COUNTS.freeBlocks} free blocks, design tokens, the CLI, and the MCP server are open source under the MIT licence.`,
    link: { label: 'Licensing', path: '/licensing' },
  },
  {
    question: 'How will Pro pricing work?',
    answer: 'We have not finalised commercial pricing yet. We are talking with Angular developers first to understand which blocks and workflows matter most.',
  },
  {
    question: 'How can I request early access or share feedback?',
    answer: 'Use the early-access section on the Pro page to tell us which blocks you need and what problem you are solving.',
    link: { label: 'Request Early Access', path: '/pro' },
  },
];

@Component({
  selector: 'app-pricing-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FaqList, PageHeader, PlanComparison, Plans, RouterLink],
  template: `
    <app-page-header
      title="Availability & early access"
      text="Arc-NG Free is open source and ready to use today. Arc-NG Pro is in development and not yet on sale."
    />
    <div class="site-container site-topics">
      <section aria-label="Availability">
        <app-plans />
      </section>

      <section aria-labelledby="compare">
        <h2 id="compare" class="mb-4 text-title font-semibold">Free vs. planned Pro</h2>
        <app-plan-comparison />
      </section>

      <section aria-labelledby="licence">
        <h2 id="licence" class="text-title font-semibold">Licence status</h2>
        <ul class="mt-4 list-disc space-y-2 ps-5 text-base/7">
          <li>All free components, free blocks, the CLI, and the MCP server are under the MIT licence.</li>
          <li>Arc-NG Pro is not commercially available yet; final pricing and commercial licence terms will be published before any release.</li>
          <li>Early access may be offered to selected interested developers during validation, with no payment required.</li>
        </ul>
        <p class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-base">
          <a routerLink="/pro" fragment="early-access" class="site-link">Request Early Access</a>
          <a routerLink="/licensing" class="site-link">Licensing</a>
        </p>
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq" class="mb-4 text-title font-semibold">Questions</h2>
        <app-faq-list [entries]="faq" />
      </section>
    </div>
  `,
})
export class PricingPage {
  protected readonly faq = FAQ;
}
