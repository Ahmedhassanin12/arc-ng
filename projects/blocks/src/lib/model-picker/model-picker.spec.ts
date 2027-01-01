import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcModelPicker } from './model-picker';

function render(models: unknown[], modelId: string | null = null) {
  const fixture = TestBed.createComponent(ArcModelPicker);
  fixture.componentRef.setInput('models', models);
  fixture.componentRef.setInput('modelId', modelId);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('ArcModelPicker', () => {
  const models = [
    { id: 'a', name: 'Claude Sonnet', provider: 'Anthropic' },
    { id: 'b', name: 'Gemini', provider: 'Google' },
  ];

  it('names the chosen model, and the first one when the id is unknown', () => {
    expect(render(models, 'b').querySelector('button')!.getAttribute('aria-label')).toBe('Model: Gemini');
    expect(render(models, 'gone').querySelector('button')!.textContent).toContain('Claude Sonnet');
  });

  it('says so when there is nothing to choose', () => {
    expect(render([]).textContent).toContain('No models available.');
  });
});
