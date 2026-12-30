import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HlmAvatarImports } from '@arc-ng/ui/avatar';
import { HlmBadge } from '@arc-ng/ui/badge';
import { HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { HlmPopoverImports } from '@arc-ng/ui/popover';
import { HlmSliderImports } from '@arc-ng/ui/slider';
import { HlmTextareaImports } from '@arc-ng/ui/textarea';
import { describe, expect, it, vi } from 'vitest';

@Component({
  imports: [HlmSliderImports, HlmTextareaImports],
  template: `
    <span id="price">Order value</span>
    <hlm-slider [value]="[200, 750]" [max]="1000" aria-labelledby="price" [valueText]="dollars" />
    <hlm-slider [value]="[1, 2]" aria-label="Nights" />
    <hlm-slider [value]="[60]" disabled aria-label="Storage" />
    <textarea hlmTextarea></textarea>
  `,
})
class Host {
  readonly dollars = (value: number) => `$${value}`;
}

@Component({
  imports: [HlmPopoverImports, HlmAvatarImports, HlmBadge],
  template: `
    <hlm-popover>
      <button type="button" hlmPopoverTrigger>Limit</button>
      <hlm-popover-content *hlmPopoverPortal>
        <h2 hlmPopoverTitle>Spending limit</h2>
        <p hlmPopoverDescription>We email you.</p>
        <input />
        <button type="button">Save</button>
      </hlm-popover-content>
    </hlm-popover>
    <hlm-avatar-group><hlm-avatar><span hlmAvatarFallback>MP</span></hlm-avatar></hlm-avatar-group>
    <a hlmBadge href="#">Version 2</a>
  `,
})
class OverlayHost {}

describe('popover, avatar group and badge', () => {
  it('reads the description, and closes when Tab leaves either end', async () => {
    // jsdom lays nothing out, so every control would count as hidden.
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    const fixture = TestBed.createComponent(OverlayHost);
    const el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    const trigger = el.querySelector('button')!;
    const dialog = () => document.querySelector('[role=dialog]');
    const open = async () => {
      trigger.click();
      await vi.waitFor(() => expect(dialog()?.getAttribute('aria-describedby')).toBeTruthy());
    };
    const tab = (from: Element, shiftKey = false) => {
      (from as HTMLElement).focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
      from.dispatchEvent(event);
      return event.defaultPrevented;
    };

    await open();
    expect(document.getElementById(dialog()!.getAttribute('aria-describedby')!)!.textContent).toBe('We email you.');
    const input = dialog()!.querySelector('input')!;
    const save = dialog()!.querySelector('button')!;
    expect(tab(input)).toBe(false);
    expect(tab(save, true)).toBe(false);
    expect(tab(save)).toBe(true);
    await vi.waitFor(() => expect(dialog()).toBeNull());

    await open();
    expect(tab(dialog()!.querySelector('input')!, true)).toBe(true);
    await vi.waitFor(() => expect(dialog()).toBeNull());

    // Focus stays on the button when there is nothing inside to take it.
    await open();
    tab(trigger);
    await vi.waitFor(() => expect(dialog()).toBeNull());

    expect(el.querySelector('hlm-avatar-group')!.classList).toContain('-space-x-1.5');
    expect(el.querySelector('a')!.className).toContain('[a]:overflow-visible');
    el.remove();
    vi.restoreAllMocks();
  });
});

@Component({
  imports: [HlmInputGroupImports],
  template: `
    <hlm-input-group>
      <input hlmInputGroupInput aria-label="Amount" />
      <hlm-input-group-addon><span>USD</span></hlm-input-group-addon>
      <hlm-input-group-addon align="inline-end"><button type="button">Clear</button></hlm-input-group-addon>
    </hlm-input-group>
  `,
})
class GroupHost {}

describe('input group', () => {
  it('focuses the field from its text, and leaves buttons alone', () => {
    const fixture = TestBed.createComponent(GroupHost);
    const el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    const input = el.querySelector('input')!;
    el.querySelector('button')!.click();
    expect(document.activeElement).not.toBe(input);
    el.querySelector('span')!.click();
    expect(document.activeElement).toBe(input);
    el.remove();
  });
});

describe('form controls', () => {
  it('tells the handles of a range apart, with their unit', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const [low, high, first, , disabled] = [...el.querySelectorAll<HTMLElement>('[role=slider]')];
    expect(low.getAttribute('aria-labelledby')).toBe(`price ${low.id}`);
    expect([low, high].map((thumb) => thumb.getAttribute('aria-label'))).toEqual(['minimum', 'maximum']);
    expect(high.getAttribute('aria-valuetext')).toBe('$750');
    expect(first.getAttribute('aria-label')).toBe('Nights, minimum');
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(disabled.getAttribute('aria-label')).toBe('Storage');
    expect(el.querySelector('textarea')!.classList).toContain('max-h-60');
  });
});
