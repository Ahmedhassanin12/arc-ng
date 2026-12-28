import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcEmptyState, type EmptyStateVariant } from './empty-states';

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcEmptyState);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

@Component({
  imports: [ArcEmptyState],
  template: `<arc-empty-state variant="error" title="Keine Rechnungen" description="Schreib die erste." secondaryActionLabel="Import">
    <ng-template #icon><i id="own"></i></ng-template>
    <ng-template #actions><a href="/new">Neue Rechnung</a></ng-template>
  </arc-empty-state>`,
})
class WithTemplates {}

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

  it('shows your own icon and actions', () => {
    const fixture = TestBed.createComponent(WithTemplates);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('ng-icon')).toBeNull();
    // Keeps the colour of the state, and stays hidden from screen readers.
    expect(el.querySelector('#own')!.closest('.text-danger[aria-hidden=true]')).not.toBeNull();
    expect([...el.querySelectorAll('button, a')].map((action) => action.textContent!.trim())).toEqual(['Import', 'Neue Rechnung']);
    expect(el.textContent!.replace(/\s+/g, ' ').trim()).toBe('Keine RechnungenSchreib die erste. Import Neue Rechnung');
  });

  it('reads out your own words while loading', () => {
    const { el } = render({ loading: true, loadingLabel: 'Wird geladen' });
    expect(el.querySelector('[role=status]')!.getAttribute('aria-label')).toBe('Wird geladen');
  });

  it('shows placeholders instead of words while loading', () => {
    const { el } = render({ loading: true });
    expect(el.querySelector('h3')).toBeNull();
    expect(el.querySelector('[aria-busy=true]')).toBeTruthy();
  });
});
