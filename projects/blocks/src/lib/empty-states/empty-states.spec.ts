import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcEmptyState, type EmptyStateVariant } from './empty-states';

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcEmptyState);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('ArcEmptyState', () => {
  it('says something different in every variant', () => {
    const variants: EmptyStateVariant[] = ['no-data', 'no-results', 'error', 'no-access', 'offline', 'coming-soon'];
    const titles = variants.map((variant) => render({ variant }).el.querySelector('h3')!.textContent);
    expect(new Set(titles).size).toBe(variants.length);
  });

  it('uses your own words', () => {
    const { el } = render({ title: 'No invoices', description: 'Create the first one.' });
    expect(el.querySelector('h3')!.textContent).toBe('No invoices');
    expect(el.querySelector('p')!.textContent).toBe('Create the first one.');
  });

  it('shows a button only when it has a label, and emits its own event', () => {
    expect(render().el.querySelector('button')).toBeNull();

    const { fixture, el } = render({ primaryActionLabel: 'New invoice', secondaryActionLabel: 'Import' });
    const clicked: string[] = [];
    fixture.componentInstance.primaryAction.subscribe(() => clicked.push('primary'));
    fixture.componentInstance.secondaryAction.subscribe(() => clicked.push('secondary'));
    for (const button of el.querySelectorAll('button')) button.click();
    expect(clicked).toEqual(['primary', 'secondary']);
  });

  it('shows placeholders instead of words while loading', () => {
    const { el } = render({ loading: true });
    expect(el.querySelector('h3')).toBeNull();
    expect(el.querySelector('[aria-busy=true]')).toBeTruthy();
  });
});
