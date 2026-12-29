import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { simpleClaude, simpleDeepseek, simpleGooglegemini, simpleMeta, simpleMistralai } from '@ng-icons/simple-icons';
import { DemoModelPicker, type ModelOption } from '../../demo-model-picker';

@Component({
  selector: 'app-model-picker-famous-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoModelPicker],
  host: { class: 'block text-center' },
  template: `
    <p class="mb-3 text-sm text-muted-foreground">Choose who answers your next question.</p>
    <app-demo-model-picker [models]="models" [(modelId)]="chosen" />
  `,
})
export class ModelPickerFamousExample {
  protected readonly chosen = signal<string | null>('claude-sonnet');
  // No icon for GPT: pass the logo from your own brand kit, or keep the spark.
  protected readonly models: readonly ModelOption[] = [
    { id: 'claude-opus', name: 'Claude Opus', provider: 'Anthropic', description: 'Hard, long tasks', icon: simpleClaude },
    { id: 'claude-sonnet', name: 'Claude Sonnet', provider: 'Anthropic', description: 'Everyday work', icon: simpleClaude },
    { id: 'claude-haiku', name: 'Claude Haiku', provider: 'Anthropic', description: 'Quick answers', icon: simpleClaude },
    { id: 'gpt', name: 'GPT', provider: 'OpenAI', description: 'General tasks' },
    { id: 'gemini', name: 'Gemini', provider: 'Google', description: 'Long documents', icon: simpleGooglegemini },
    { id: 'llama', name: 'Llama', provider: 'Meta', description: 'Open weights', icon: simpleMeta },
    { id: 'mistral', name: 'Mistral', provider: 'Mistral AI', description: 'Fast and compact', icon: simpleMistralai },
    { id: 'deepseek', name: 'DeepSeek', provider: 'DeepSeek', description: 'Code and reasoning', icon: simpleDeepseek },
  ];
}
