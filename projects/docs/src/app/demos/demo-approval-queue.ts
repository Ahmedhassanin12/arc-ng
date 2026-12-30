import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, input, output } from '@angular/core';
import { HlmBadge, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideShield, lucideShieldAlert, lucideShieldCheck } from '@ng-icons/lucide';

export interface ApprovalRequest {
  readonly id: string;
  readonly title: string;
  readonly agent: string;
  readonly risk: 'low' | 'medium' | 'high';
  readonly time?: string;
  readonly command?: string;
  readonly reason?: string;
  readonly details?: readonly { readonly label: string; readonly value: string }[];
}

/** Independently authored demo-only preview for the `approval-queue` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-approval-queue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadge, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideShield, lucideShieldAlert, lucideShieldCheck })],
  host: { class: 'block min-w-0' },
  template: `
    <div tabindex="-1" class="grid gap-4 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl border border-border bg-card p-5 text-sm">
      <p class="font-medium">Waiting for you: {{ requests().length }}</p>
      @for (item of requests(); track item.id; let first = $first) {
        <div class="grid gap-2 border-t border-border pt-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-medium">{{ item.title }}</span>
            <span hlmBadge variant="outline" class="gap-1" [class]="item.risk === 'high' ? 'border-transparent bg-danger-soft text-danger' : item.risk === 'medium' ? 'border-transparent bg-warning-soft text-warning' : 'border-transparent bg-success-soft text-success'">
              <ng-icon [name]="item.risk === 'high' ? 'lucideShieldAlert' : item.risk === 'medium' ? 'lucideShield' : 'lucideShieldCheck'" aria-hidden="true" />
              {{ item.risk }} risk
            </span>
          </div>
          <p class="text-muted-foreground">{{ item.agent }}. {{ item.reason }}</p>
          @if (first) {
            @if (item.command) {
              <code class="rounded-md bg-muted p-2 font-mono whitespace-pre-wrap">{{ item.command }}</code>
            }
            @for (fact of item.details ?? []; track fact.label) {
              <p class="flex justify-between gap-4"><span class="text-muted-foreground">{{ fact.label }}</span><span>{{ fact.value }}</span></p>
            }
          }
          <div class="flex gap-2">
            <button hlmBtn size="sm" type="button" data-allow class="bg-ai text-ai-foreground hover:bg-ai/90" [attr.aria-label]="'Allow: ' + item.title" (click)="answer(item, true)">Allow</button>
            <button hlmBtn size="sm" type="button" variant="outline" [attr.aria-label]="'Refuse: ' + item.title" (click)="answer(item, false)">Refuse</button>
          </div>
        </div>
      } @empty {
        <p class="text-muted-foreground">No agent is waiting.</p>
      }
      <p class="text-muted-foreground tabular-nums">{{ resolved() }} answered</p>
    </div>
  `,
})
export class DemoApprovalQueue {
  readonly requests = input.required<readonly ApprovalRequest[]>();
  readonly approve = output<ApprovalRequest>();
  readonly deny = output<ApprovalRequest>();
  readonly resolved = input(0);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private answered: { readonly id: string; readonly index: number } | null = null;

  constructor() {
    // The focused button leaves with its request, so the next one gets the focus.
    afterRenderEffect(() => {
      const requests = this.requests();
      const answered = this.answered;
      if (!answered || requests.some((item) => item.id === answered.id)) return;
      this.answered = null;
      const buttons = this.host.querySelectorAll<HTMLElement>('[data-allow]');
      (buttons[Math.min(answered.index, buttons.length - 1)] ?? this.host.querySelector<HTMLElement>('[tabindex]'))?.focus();
    });
  }

  protected answer(item: ApprovalRequest, approved: boolean): void {
    if (this.host.contains(document.activeElement)) this.answered = { id: item.id, index: this.requests().indexOf(item) };
    (approved ? this.approve : this.deny).emit(item);
  }
}
