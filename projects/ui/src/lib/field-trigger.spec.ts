import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { HlmDatePickerImports } from './helm/date-picker/src/index';
import { HlmSelectImports } from './helm/select/src/index';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports, HlmSelectImports],
  template: `
    <hlm-select>
      <hlm-select-trigger [aria-label]="name()" aria-describedby="hint"><hlm-select-value placeholder="Region" /></hlm-select-trigger>
    </hlm-select>
    <hlm-date-picker>
      <hlm-date-picker-trigger [aria-label]="name()" aria-describedby="hint">Choose a date</hlm-date-picker-trigger>
    </hlm-date-picker>
    <p id="hint">Hint</p>
  `,
})
class Fields {
  readonly name = signal('First');
}

it.each(['hlm-select-trigger', 'hlm-date-picker-trigger'])('%s passes its name and description to the button', async (selector) => {
  const fixture = TestBed.createComponent(Fields);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement.querySelector(selector);
  const button = host.querySelector('button')!;
  expect(button.getAttribute('aria-label')).toBe('First');
  expect(button.getAttribute('aria-describedby')).toContain('hint');
  expect(host.hasAttribute('aria-label')).toBe(false);
  expect(host.hasAttribute('aria-describedby')).toBe(false);

  fixture.componentInstance.name.set('Second');
  await fixture.whenStable();
  expect(button.getAttribute('aria-label')).toBe('Second');
});
