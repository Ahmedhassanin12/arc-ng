import type { Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DemoAreaChartCard } from './demo-area-chart-card';
import { DemoBarChartCard } from './demo-bar-chart-card';
import { DemoFileUpload } from './demo-file-upload';
import { DemoMultiStepForm } from './demo-multi-step-form';
import { DemoSettingsSections } from './demo-settings-sections';
import { DemoTeamMembers } from './demo-team-members';
import { DemoTopBar } from './demo-top-bar';

function render<T>(type: Type<T>) {
  const fixture: ComponentFixture<T> = TestBed.createComponent(type);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const button = (name: string, root: ParentNode = el) =>
    Array.from(root.querySelectorAll('button')).find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name,
    ) as HTMLButtonElement;
  return {
    fixture,
    el,
    button,
    click(name: string, root?: ParentNode) {
      button(name, root).click();
      fixture.detectChanges();
    },
    type(selector: string, value: string) {
      const field = el.querySelector(selector) as HTMLInputElement | HTMLSelectElement;
      field.value = value;
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input'));
      fixture.detectChanges();
    },
    submit() {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
    },
  };
}

describe('Demo-only Pro previews', () => {
  // jsdom has no layout, and the select scrolls to the chosen option.
  beforeEach(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });

  it('top bar searches commands and clears unread alerts', async () => {
    const { fixture, button, click } = render(DemoTopBar);
    const chosen = vi.fn();
    fixture.componentInstance.commandSelect.subscribe(chosen);

    click('Notifications, 2 unread');
    await fixture.whenStable();
    click('Mark all read', document);
    expect(button('Notifications, 0 unread')).toBeDefined();

    click('Search pages and actions');
    await fixture.whenStable();
    const search = document.querySelector(
      'input[aria-label="Search commands"]',
    ) as HTMLInputElement;
    search.value = 'invite';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const results = document.querySelectorAll<HTMLButtonElement>('hlm-dialog-content li button');
    expect(results.length).toBe(1);
    results[0].click();
    expect(chosen).toHaveBeenCalledWith(expect.objectContaining({ id: 'invite' }));
  });

  it('area chart switches range and shows values for the focused point', () => {
    const { fixture, el } = render(DemoAreaChartCard);
    const slots = () => el.querySelectorAll<HTMLButtonElement>('button[aria-label*="Web"]');
    expect(slots().length).toBe(5);

    slots()[4].dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(el.textContent).toContain('$11,800');

    fixture.componentRef.setInput('range', '7d');
    fixture.detectChanges();
    expect(slots().length).toBe(7);
  });

  it('bar chart shows the picked month and hides the comparison', () => {
    const { el, click } = render(DemoBarChartCard);
    click('Dec: 2026 $31,500, 2025 $24,600');
    expect(el.querySelector('p.mt-3')?.textContent).toContain('$31,500');
    const bars = () => el.querySelectorAll('.rounded-t-sm:not(.invisible)').length;
    expect(bars()).toBe(10);
    click('Show 2025');
    expect(bars()).toBe(5);
  });

  it('file upload retries, removes and rejects oversized files', () => {
    const { fixture, el, button, click } = render(DemoFileUpload);
    click('Retry');
    expect(button('Retry')).toBeUndefined();
    click('Remove customer-import.csv');
    expect(el.querySelectorAll('li').length).toBe(2);

    const big = new File(['x'], 'huge.zip');
    Object.defineProperty(big, 'size', { value: 11_000_000 });
    const drop = new Event('drop', { cancelable: true });
    Object.assign(drop, { dataTransfer: { files: [big] } });
    el.querySelector('.border-dashed')!.dispatchEvent(drop);
    fixture.detectChanges();
    expect(el.textContent).toContain('Larger than 10 MB');
  });

  it('multi-step form validates each step before finishing', async () => {
    const { fixture, el, type, submit } = render(DemoMultiStepForm);
    submit();
    expect(el.textContent).toContain('Project name is required');
    type('[id$=-project]', 'Billing API');
    (el.querySelector('[id$=-region]') as HTMLButtonElement).click();
    await fixture.whenStable();
    (document.querySelector('hlm-select-item') as HTMLElement).click();
    await fixture.whenStable();
    expect(el.querySelector('[id$=-region]')!.textContent).toContain('Europe');
    submit();
    type('[id$=-contact]', 'nope');
    submit();
    expect(el.textContent).toContain('Enter a valid email address');
    type('[id$=-contact]', 'ops@northstarlabs.example');
    submit();
    expect(el.textContent).toContain('All done');
  });

  it('settings emits the edited profile', () => {
    const { fixture, type, submit } = render(DemoSettingsSections);
    const saved = vi.fn();
    fixture.componentInstance.profileSave.subscribe(saved);
    type('input[type="text"]', 'Maya P.');
    submit();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ name: 'Maya P.' }));
  });

  it('team members invites up to the seat limit, filters and removes', async () => {
    const { fixture, el, type, submit, click } = render(DemoTeamMembers);
    fixture.componentRef.setInput('seatLimit', 4);
    fixture.detectChanges();
    const rows = () => el.querySelectorAll('li').length;
    type('input[type="email"]', 'ana@northstarlabs.example');
    submit();
    expect(rows()).toBe(4);
    type('input[type="email"]', 'extra@northstarlabs.example');
    submit();
    expect(rows()).toBe(4);
    click('Actions for ana');
    await fixture.whenStable();
    click('Remove from team', document);
    expect(rows()).toBe(3);
    type('input[type="search"]', 'liam');
    expect(rows()).toBe(1);
  });
});
