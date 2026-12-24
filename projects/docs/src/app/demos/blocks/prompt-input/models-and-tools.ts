import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcPromptInput } from '@arc-ng/blocks';
import { lucideGlobe, lucideLightbulb } from '@ng-icons/lucide';

@Component({
  selector: 'app-prompt-input-models-and-tools-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcPromptInput],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <arc-prompt-input placeholder="Ask about your customers" [models]="models" [(modelId)]="model" [tools]="tools" [(activeTools)]="active" />
  `,
})
export class PromptInputModelsAndToolsExample {
  protected readonly models = [
    { id: 'fast', name: 'Fast', description: 'Short questions and summaries' },
    { id: 'thorough', name: 'Thorough', description: 'Several steps or a lot of data' },
  ];
  protected readonly tools = [
    { id: 'web', label: 'Search the web', icon: lucideGlobe },
    { id: 'think', label: 'Think longer', icon: lucideLightbulb },
  ];
  protected readonly model = signal<string | null>('thorough');
  protected readonly active = signal<readonly string[]>(['think']);
}
