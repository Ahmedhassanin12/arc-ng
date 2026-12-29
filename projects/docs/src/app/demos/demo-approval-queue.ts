import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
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
    <div class="grid gap-4 rounded-xl border border-border bg-card p-5 text-sm">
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
            <button hlmBtn size="sm" type="button" class="bg-ai text-ai-foreground hover:bg-ai/90" [attr.aria-label]="'Allow: ' + item.title" (click)="approve.emit(item)">Allow</button>
            <button hlmBtn size="sm" type="button" variant="outline" [attr.aria-label]="'Refuse: ' + item.title" (click)="deny.emit(item)">Refuse</button>
          </div>
        </div>
      } @empty {
        <p class="text-muted-foreground">No agent is waiting.</p>
      }
    </div>
  `,
})
export class DemoApprovalQueue {
  readonly requests = input.required<readonly ApprovalRequest[]>();
  readonly approve = output<ApprovalRequest>();
  readonly deny = output<ApprovalRequest>();
}
