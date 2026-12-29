import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  HlmCalendarImports,
  HlmComboboxImports,
  HlmCommandImports,
  HlmDatePickerImports,
} from '@arc-ng/ui';
import { afterEach, describe, expect, it, vi } from 'vitest';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  template: `
    <hlm-calendar
      [locale]="locale()"
      [date]="date()"
      (dateChange)="date.set($event)"
      [min]="min"
      [max]="max"
    />
  `,
})
class Calendar {
  readonly locale = signal<string | undefined>(undefined);
  readonly date = signal<Date | undefined>(new Date(2026, 11, 31));
  readonly min = new Date(1940, 0, 1);
  readonly max = new Date(2027, 11, 31);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports, ReactiveFormsModule],
  template: `
    <hlm-date-picker id="single" locale="de" [formControl]="single" [dateDisabled]="weekend">
      <hlm-date-picker-input />
    </hlm-date-picker>
  `,
})
class Picker {
  readonly single = new FormControl<Date | null>(new Date(2027, 0, 14));
  readonly weekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
}

async function show<T>(type: new () => T): Promise<{ app: T; el: HTMLElement; fixture: ComponentFixture<T> }> {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return { app: fixture.componentInstance, el: fixture.nativeElement, fixture };
}

afterEach(() => {
  document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren());
  document.querySelectorAll('body > div[id^="root"]').forEach((node) => node.remove());
});

const button = (root: ParentNode, text: string) =>
  [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent!.trim() === text)!;
const key = (target: Element, init: KeyboardEventInit) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
const tabbable = (el: HTMLElement) =>
  el.querySelector('table [role="gridcell"][tabindex="0"]')!.getAttribute('aria-label');

describe('Calendar header', () => {
  it('reaches a far month through the year and month grids', async () => {
    const { el, fixture } = await show(Calendar);
    el.querySelector<HTMLButtonElement>('[data-drill="year"]')!.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('[aria-label="Go to the previous years"]')!.click();
    await fixture.whenStable();
    button(el, '2010').click();
    await fixture.whenStable();
    button(el, 'Jun').click();
    await fixture.whenStable();

    expect(el.querySelector('hlm-calendar-drill')).toBeNull();
    // June has no 31st, so the last day of June is next.
    expect(tabbable(el)).toMatch(/ 30 June 2010$/);
    expect(el.querySelector('[data-drill="month"]')!.textContent!.trim()).toBe('Jun');
    expect((document.activeElement as HTMLElement).getAttribute('aria-label')).toBe(tabbable(el));
  });

  it('closes the grid with Escape and goes back to its button', async () => {
    const { el, fixture } = await show(Calendar);
    const month = el.querySelector<HTMLButtonElement>('[data-drill="month"]')!;
    month.click();
    await fixture.whenStable();
    key(document.activeElement!, { key: 'Escape' });
    await fixture.whenStable();
    expect(el.querySelector('hlm-calendar-drill')).toBeNull();
    expect(document.activeElement).toBe(month);
  });

  it('moves by a year with Shift and Page Up, within the limits', async () => {
    const { el, fixture } = await show(Calendar);
    const press = async (name: string) => {
      key(el.querySelector('table [tabindex="0"]')!, { key: name, shiftKey: true });
      await fixture.whenStable();
    };
    await press('PageUp');
    expect(tabbable(el)).toMatch(/ 31 December 2025$/);
    await press('PageDown');
    await press('PageDown');
    expect(tabbable(el)).toMatch(/ 31 December 2027$/);
  });

  it('speaks the language of its locale', async () => {
    const { app, el, fixture } = await show(Calendar);
    app.locale.set('de');
    await fixture.whenStable();
    expect(el.querySelector('[data-drill="month"]')!.textContent!.trim()).toMatch(/^Dez/);
    expect(el.querySelector('th')!.getAttribute('aria-label')).toBe('Montag');
    expect(tabbable(el)).toBe('Donnerstag, 31 Dezember 2026');
  });
});

describe('Date picker options', () => {
  it('shows the date in its locale and refuses a blocked day that was typed', async () => {
    const { app, el, fixture } = await show(Picker);
    const field = el.querySelector('input')!;
    expect(field.value).toMatch(/^14\. Jan\.? 2027$/);
    field.dispatchEvent(new Event('focus'));
    field.value = '2027-01-16';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(app.single.value).toBeNull();
  });

  it('opens a named popover with the focus on the chosen day', async () => {
    const { el, fixture } = await show(Picker);
    el.querySelector<HTMLButtonElement>('button[aria-label="Open calendar"], hlm-input-group-addon button:last-child')!.click();
    await fixture.whenStable();
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-label')).toBe('Choose date');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Donnerstag, 14 Januar 2027');
    expect(dialog.querySelector('[aria-label="Samstag, 16 Januar 2027"]')!.getAttribute('aria-disabled')).toBe('true');
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCommandImports],
  template: `
    <hlm-command>
      <hlm-command-input placeholder="Search actions" />
      <hlm-command-list>
        <button hlmCommandItem value="Log out" [keywords]="['sign out']">Log out</button>
        <button hlmCommandItem value="Résumé settings">Résumé settings</button>
      </hlm-command-list>
    </hlm-command>
  `,
})
class Command {}

describe('Command search', () => {
  it('matches every word without accents, finds keywords, and reads out the result', async () => {
    const { el, fixture } = await show(Command);
    const field = el.querySelector('input')!;
    expect(field.getAttribute('aria-label')).toBe('Search actions');
    expect(el.querySelector('[role="listbox"]')!.getAttribute('aria-label')).toBe('Results');
    const search = async (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      return [...el.querySelectorAll('[hlmCommandItem]:not([data-hidden])')].map((item) =>
        item.textContent!.trim(),
      );
    };

    expect(await search('settings resume')).toEqual(['Résumé settings']);
    expect(await search('sign')).toEqual(['Log out']);
    await vi.waitFor(() => expect(el.querySelector('[role="status"]')!.textContent).toBe('1 result'));
    expect(await search('zzz')).toEqual([]);
    await vi.waitFor(() => expect(el.querySelector('[role="status"]')!.textContent).toBe('No results'));
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmComboboxImports, ReactiveFormsModule],
  template: `
    <hlm-combobox [formControl]="city">
      <hlm-combobox-input aria-label="City" />
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-empty>No city matches.</hlm-combobox-empty>
        <hlm-combobox-list>
          @for (name of cities; track name) {
            <hlm-combobox-item [value]="name">{{ name }}</hlm-combobox-item>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox>
    <hlm-combobox-multiple [formControl]="team">
      <hlm-combobox-chips>
        <ng-container *hlmComboboxValues="let values">
          @for (name of values; track name) {
            <hlm-combobox-chip [value]="name" [removeAriaLabel]="'Remove ' + name">{{ name }}</hlm-combobox-chip>
          }
        </ng-container>
        <input hlmComboboxChipInput aria-label="Team" />
      </hlm-combobox-chips>
    </hlm-combobox-multiple>
  `,
})
class Combobox {
  readonly cities = ['Cairo', 'Berlin', 'Bern'];
  readonly city = new FormControl<string | null>(null);
  readonly team = new FormControl<string[]>(['Amira', 'Ben'], { nonNullable: true });
}

describe('Combobox', () => {
  it('filters as you type and chooses with the keyboard', async () => {
    const { app, el, fixture } = await show(Combobox);
    const field = el.querySelector<HTMLInputElement>('input[aria-label="City"]')!;
    const type = async (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const shown = () =>
      [...document.querySelectorAll('[role="option"]:not([data-hidden])')].map((o) => o.textContent!.trim());

    await type('ber');
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('[role="listbox"]')!.getAttribute('aria-label')).toBe('Options');
    expect(shown()).toEqual(['Berlin', 'Bern']);
    key(field, { key: 'ArrowDown', keyCode: 40 });
    key(field, { key: 'Enter', keyCode: 13 });
    await fixture.whenStable();
    expect(app.city.value).toMatch(/^Ber/);

    await type('zzz');
    expect(shown()).toEqual([]);
    expect(document.querySelector('hlm-combobox-content')!.hasAttribute('data-empty')).toBe(true);
  });

  it('removes a chosen option with its button', async () => {
    const { app, el, fixture } = await show(Combobox);
    el.querySelector<HTMLButtonElement>('[aria-label="Remove Amira"]')!.click();
    await fixture.whenStable();
    expect(app.team.value).toEqual(['Ben']);
  });
});
