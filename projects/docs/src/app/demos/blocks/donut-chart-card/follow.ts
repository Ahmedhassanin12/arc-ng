import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcDonutChartCard, type DonutSlice } from '@arc-ng/blocks';

const CHANNELS: readonly (DonutSlice & { readonly reply: string })[] = [
  { id: 'email', label: 'Email', value: 420, reply: '3 hours' },
  { id: 'chat', label: 'In-app chat', value: 310, reply: '4 minutes' },
  { id: 'phone', label: 'Phone', value: 145, reply: '1 minute' },
];

@Component({
  selector: 'app-donut-chart-card-follow-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDonutChartCard],
  host: { class: 'mx-auto block max-w-xl min-w-0' },
  template: `
    <arc-donut-chart-card title="Tickets by channel" centerLabel="Tickets" [slices]="channels" [(activeId)]="active" />
    <p class="mt-3 text-center text-sm text-muted-foreground">{{ line() }}</p>
  `,
})
export class DonutChartCardFollowExample {
  protected readonly channels = CHANNELS;
  protected readonly active = signal<string | null>(null);
  protected readonly line = computed(() => {
    const channel = CHANNELS.find(({ id }) => id === this.active());
    return channel ? `${channel.label}: first reply after ${channel.reply}` : 'Point at a channel to see its first reply.';
  });
}
