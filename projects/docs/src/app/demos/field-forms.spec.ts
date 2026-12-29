import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FieldReactiveFormExample } from './ui/field/reactive-form';
import { FieldSignalFormExample } from './ui/field/signal-form';
import { FieldTemplateFormExample } from './ui/field/template-form';

afterEach(() => {
  document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren());
});

describe('Field form demos', () => {
  it('validates and submits FieldReactiveFormExample', async () => {
    const fixture = TestBed.createComponent(FieldReactiveFormExample);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const submit = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const status = () => el.querySelector('[role="status"]')?.textContent?.trim() ?? '';

    document.body.append(el);
    submit.click();
    await fixture.whenStable();
    expect(status()).toBe('');
    expect(el.textContent).toContain('Enter a name for the project');
    await vi.waitFor(() => expect(document.activeElement).toBe(el.querySelector('input')));

    const group = fixture.componentInstance['project'];
    group.setValue({ name: 'Atlas', region: 'Frankfurt', due: new Date(2026, 11, 20) });
    await fixture.whenStable();
    submit.click();
    await fixture.whenStable();
    expect(status()).toBe('Project created');
    el.remove();
  });

  it('validates and submits FieldTemplateFormExample', async () => {
    const fixture = TestBed.createComponent(FieldTemplateFormExample);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('input[type="email"]')!;
    const submit = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const status = () => el.querySelector('[role="status"]')?.textContent?.trim() ?? '';

    input.value = 'not-an-email';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    submit.click();
    await fixture.whenStable();
    expect(status()).toBe('');

    input.value = 'maya@northstar.example';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    submit.click();
    await fixture.whenStable();
    expect(status()).toBe('Settings saved');
  });

  it('validates and submits FieldSignalFormExample', async () => {
    const fixture = TestBed.createComponent(FieldSignalFormExample);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const submit = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const status = () => el.querySelector('[role="status"]')?.textContent?.trim() ?? '';

    document.body.append(el);
    submit.click();
    await fixture.whenStable();
    expect(status()).toBe('');
    await vi.waitFor(() => expect(document.activeElement).toBe(el.querySelector('textarea')));

    fixture.componentInstance['request'].set({
      reason: 'New monitors',
      amount: [200],
      agreed: true,
    });
    await fixture.whenStable();
    submit.click();
    await fixture.whenStable();
    await vi.waitFor(() => expect(status()).toBe('Request sent'));
    el.remove();
  });
});
