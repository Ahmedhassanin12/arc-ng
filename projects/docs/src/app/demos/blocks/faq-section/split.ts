import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoFaqSection, type FaqItem } from '../../demo-faq-section';

@Component({
  selector: 'app-faq-section-split-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFaqSection],
  host: { class: 'mx-auto block w-full max-w-6xl min-w-0' },
  template: `
    <app-demo-faq-section
      title="Questions, answered"
      description="What teams ask us before their first release."
      [items]="items"
      supportTitle="Ask a person"
      supportText="We answer within one working day."
      supportLabel="Write to us"
      (supportClick)="notice.set('Write to us was pressed.')"
    />
    <p class="mt-3 min-h-5 text-center text-sm text-muted-foreground" role="status">{{ notice() }}</p>
  `,
})
export class FaqSectionSplitExample {
  protected readonly notice = signal('');
  protected readonly items: readonly FaqItem[] = [
    {
      id: 'q1',
      question: 'What do I need to change in my pipeline?',
      answer: 'One line. It tells Northstar that a release started, and everything else is read from the pipeline itself.',
      category: 'Setup',
    },
    {
      id: 'q2',
      question: 'Does it slow down my site?',
      answer: 'No. The script is 3 KB, loads after your page, and sends its numbers when the visitor leaves.',
      category: 'Setup',
    },
    {
      id: 'q3',
      question: 'Can you see our code?',
      answer: 'No. We get the name, author and time of a change. The content never leaves your repository.',
      category: 'Security',
    },
    {
      id: 'q4',
      question: 'Where is our data kept?',
      answer: 'In the region you choose when you create the project: Frankfurt, Virginia or Singapore.',
      category: 'Security',
    },
    {
      id: 'q5',
      question: 'Can I change my plan later?',
      answer: 'Yes, at any time. You pay the difference for the days that are left, or keep it as credit.',
      category: 'Billing',
    },
    {
      id: 'q6',
      question: 'What happens when a payment fails?',
      answer: 'Nothing stops. The owner gets an email and has seven days to update the card.',
      category: 'Billing',
    },
  ];
}
