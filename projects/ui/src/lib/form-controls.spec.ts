import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HlmSliderImports } from '@arc-ng/ui/slider';
import { HlmTextareaImports } from '@arc-ng/ui/textarea';
import { describe, expect, it } from 'vitest';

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
