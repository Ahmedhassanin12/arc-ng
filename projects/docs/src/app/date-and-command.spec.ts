import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  HlmCalendarImports,
  HlmComboboxImports,
  HlmCommandImports,
  HlmDatePickerImports,
  HlmSelectImports,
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
  imports: [HlmCalendarImports],
  template: `<hlm-calendar-range [numberOfMonths]="2" />`,
})
class Range {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCalendarImports],
  template: `<hlm-calendar locale="ar" previousLabel="السابق" nextLabel="التالي" />`,
})
class Named {}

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
    expect(tabbable(el)).toBe('Donnerstag, 31. Dezember 2026');
  });

  it('names its month, year and arrow buttons in that language', async () => {
    const { app, el, fixture } = await show(Calendar);
    const names = () =>
      [...el.querySelectorAll('button:not([role="gridcell"])')].map((b) => b.getAttribute('aria-label'));
    expect(names()).toEqual(['Go to the previous month', 'Month: Dec', 'Year: 2026', 'Go to the next month']);
    app.locale.set('de');
    await fixture.whenStable();
    expect(names()).toEqual(['letzten Monat', expect.stringMatching(/^Monat: Dez/), 'Jahr: 2026', 'nächsten Monat']);
  });

  it('lets the arrow names be set', async () => {
    const { el } = await show(Named);
    expect(el.querySelector('[data-slot="calendar"]')!.getAttribute('lang')).toBe('ar');
    expect(el.querySelector('[aria-label="السابق"]')).not.toBeNull();
    expect(el.querySelector('[aria-label="التالي"]')).not.toBeNull();
  });

  it('previews the range up to the focused day, and chooses nothing', async () => {
    const { el, fixture } = await show(Range);
    const day = (n: number) =>
      [...el.querySelector('[brnCalendarMonth]')!.querySelectorAll<HTMLButtonElement>('button[role="gridcell"], td button')]
        .find((b) => b.textContent!.trim() === String(n) && !b.hasAttribute('data-outside'))!;
    day(10).click();
    await fixture.whenStable();
    day(13).dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect([11, 12, 13, 14].map((n) => day(n).getAttribute('data-preview'))).toEqual(['middle', 'middle', 'end', null]);
    day(8).dispatchEvent(new Event('pointerenter'));
    await fixture.whenStable();
    expect([8, 9, 11].map((n) => day(n).getAttribute('data-preview'))).toEqual(['end', 'middle', null]);
    day(12).click();
    await fixture.whenStable();
    expect(el.querySelector('[data-preview]')).toBeNull();
  });

  it('keeps both arrows on the first of two months, where a phone shows them', async () => {
    const { el } = await show(Range);
    const [first, second] = [...el.querySelectorAll('[brnCalendarMonth]')];
    const next = (month: Element) => month.querySelector('[aria-label="Go to the next month"]')!;
    expect(next(first).classList).toContain('md:hidden');
    expect(next(second).classList).toContain('max-md:invisible');
    expect(first.querySelector('[aria-label="Go to the previous month"]')).not.toBeNull();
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
    expect(document.activeElement!.getAttribute('aria-label')).toBe('Donnerstag, 14. Januar 2027');
    expect(dialog.querySelector('[aria-label="Samstag, 16. Januar 2027"]')!.getAttribute('aria-disabled')).toBe('true');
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
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-list aria-label="People">
          @for (name of cities; track name) {
            <hlm-combobox-item [value]="name">{{ name }}</hlm-combobox-item>
          }
        </hlm-combobox-list>
      </hlm-combobox-content>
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

  it('says that several can be chosen only where they can', async () => {
    const { el, fixture } = await show(Combobox);
    const listOf = async (label: string) => {
      const field = el.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
      field.value = 'ber';
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      return [...document.querySelectorAll('[role="listbox"]')].at(-1)!;
    };
    expect((await listOf('City')).hasAttribute('aria-multiselectable')).toBe(false);
    expect((await listOf('Team')).getAttribute('aria-multiselectable')).toBe('true');
  });

  it('reads out how many options a search leaves', async () => {
    const { el, fixture } = await show(Combobox);
    const field = el.querySelector<HTMLInputElement>('input[aria-label="City"]')!;
    const said = async (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      await new Promise((done) => setTimeout(done, 600));
      await fixture.whenStable();
      return document.querySelector('hlm-combobox-content > [role="status"]:last-child')!.textContent;
    };
    expect(await said('ber')).toBe('2 results');
    expect(await said('cai')).toBe('1 result');
    // The empty message of the combobox reads itself out.
    expect(await said('zzz')).toBe('');
  });

  it('removes a chosen option with its button', async () => {
    const { app, el, fixture } = await show(Combobox);
    el.querySelector<HTMLButtonElement>('[aria-label="Remove Amira"]')!.click();
    await fixture.whenStable();
    expect(app.team.value).toEqual(['Ben']);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSelectImports],
  template: `
    <hlm-select>
      <hlm-select-trigger aria-label="Fruit"><hlm-select-value placeholder="Choose" /></hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        @for (name of fruits; track name) {
          <hlm-select-item [value]="name">{{ name }}</hlm-select-item>
        }
      </hlm-select-content>
    </hlm-select>
  `,
})
class Fruit {
  readonly fruits = ['Banana', 'Apple', 'Cherry', 'Blueberry'];
}

describe('Select', () => {
  it('opens on the first option that starts with a typed letter, and chooses nothing', async () => {
    for (const [letter, option] of [['b', 'Banana'], ['c', 'Cherry']]) {
      const { el, fixture } = await show(Fruit);
      const trigger = el.querySelector('button')!;
      key(trigger, { key: letter, keyCode: letter.toUpperCase().charCodeAt(0) });
      await new Promise((done) => setTimeout(done, 400));
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(document.getElementById(trigger.getAttribute('aria-activedescendant')!)!.textContent!.trim()).toBe(option);
      expect(trigger.textContent).toContain('Choose');
      fixture.destroy();
      document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren());
    }
  });
});
