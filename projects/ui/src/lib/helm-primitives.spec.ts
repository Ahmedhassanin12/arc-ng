import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmCalendarImports } from '@arc-ng/ui/calendar';
import { HlmDialogImports } from '@arc-ng/ui/dialog';
import { HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { HlmSelectImports } from '@arc-ng/ui/select';
import { HlmTabsImports } from '@arc-ng/ui/tabs';
import { HlmTooltipImports } from '@arc-ng/ui/tooltip';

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

@Component({
  imports: [HlmDialogImports, HlmButtonImports],
  template: `
    <hlm-dialog>
      <button hlmBtn hlmDialogTrigger type="button">Open dialog</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>Delete project</h2>
          <p hlmDialogDescription>This removes the project permanently.</p>
        </hlm-dialog-header>
        <hlm-dialog-footer>
          <button hlmBtn variant="outline" type="button" hlmDialogClose>Cancel</button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
class DialogHost {}

@Component({
  imports: [HlmTooltipImports, HlmButtonImports],
  template: `<button hlmBtn type="button" hlmTooltip="Copy link" [showDelay]="0" [hideDelay]="0">Hover me</button>`,
})
class TooltipHost {}

@Component({
  imports: [HlmTabsImports],
  template: `
    <hlm-tabs tab="overview">
      <hlm-tabs-list aria-label="Account sections">
        <button type="button" hlmTabsTrigger="overview">Overview</button>
        <button type="button" hlmTabsTrigger="billing">Billing</button>
      </hlm-tabs-list>
      <div hlmTabsContent="overview">Overview content</div>
      <div hlmTabsContent="billing">Billing content</div>
    </hlm-tabs>
  `,
})
class TabsHost {}

@Component({
  imports: [HlmCalendarImports],
  template: `
    <hlm-calendar
      [date]="selected()"
      [defaultFocusedDate]="anchor"
      (dateChange)="selected.set($event)"
    />
  `,
})
class CalendarHost {
  readonly anchor = new Date(2026, 11, 15);
  readonly selected = signal<Date | undefined>(undefined);
}

@Component({
  imports: [HlmCalendarImports],
  template: `
    <hlm-calendar-range
      [startDate]="start()"
      [endDate]="end()"
      [defaultFocusedDate]="anchor"
      (startDateChange)="start.set($event)"
      (endDateChange)="end.set($event)"
    />
  `,
})
class CalendarRangeHost {
  readonly anchor = new Date(2026, 11, 15);
  readonly start = signal<Date | undefined>(undefined);
  readonly end = signal<Date | undefined>(undefined);
}

@Component({
  imports: [HlmCalendarImports],
  template: `<hlm-calendar captionLayout="dropdown" [date]="date" [defaultFocusedDate]="date" [min]="min" [max]="max" />`,
})
class CalendarMenusHost {
  readonly date = new Date(2000, 4, 20);
  readonly min = new Date(1940, 0, 1);
  readonly max = new Date(2005, 11, 31);
}

@Component({
  imports: [HlmCalendarImports],
  template: `<hlm-calendar-range captionLayout="dropdown" [numberOfMonths]="2" [defaultFocusedDate]="anchor" />`,
})
class RangeMenusHost {
  readonly anchor = new Date(2026, 11, 15);
}

@Component({
  imports: [HlmSelectImports],
  template: `
    <hlm-select-multiple [value]="chosen()" (valueChange)="chosen.set($event)">
      <hlm-select-trigger>
        <hlm-select-placeholder>Choose tags</hlm-select-placeholder>
        <hlm-select-values-content>
          <span *hlmSelectValues="let values">{{ values.join(', ') }}</span>
        </hlm-select-values-content>
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-item value="alpha">Alpha</hlm-select-item>
        <hlm-select-item value="beta">Beta</hlm-select-item>
      </hlm-select-content>
    </hlm-select-multiple>
  `,
})
class SelectMultipleHost {
  readonly chosen = signal<string[] | null | undefined>([]);
}

@Component({
  imports: [HlmInputGroupImports],
  template: `
    <hlm-input-group>
      <hlm-input-group-addon align="inline-start">
        <span hlmInputGroupText>https://</span>
      </hlm-input-group-addon>
      <input hlmInputGroupInput type="text" aria-label="Domain" placeholder="example.com" />
      <hlm-input-group-addon align="inline-end">
        <button hlmInputGroupButton type="button">Check</button>
      </hlm-input-group-addon>
    </hlm-input-group>
  `,
})
class InputGroupHost {}

describe('Untested Helm primitives', () => {
  it('opens HlmDialog with aria-labelledby and closes on Cancel', async () => {
    const { el, fixture } = await show(DialogHost);
    el.querySelector<HTMLButtonElement>('[hlmDialogTrigger]')!.click();
    await fixture.whenStable();

    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    const labelId = dialog!.getAttribute('aria-labelledby');
    expect(labelId).toBeTruthy();
    expect(document.getElementById(labelId!)?.textContent?.trim()).toBe('Delete project');

    const cancel = [...dialog!.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === 'Cancel',
    )!;
    cancel.click();
    await fixture.whenStable();
    await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
  });

  it('opens HlmTooltip overlay with shadow-popover', async () => {
    const { el, fixture } = await show(TooltipHost);
    const trigger = el.querySelector<HTMLButtonElement>('button')!;
    const enter = new Event('pointerenter', { bubbles: false });
    Object.assign(enter, { pointerType: 'mouse' });
    trigger.dispatchEvent(enter);
    await fixture.whenStable();

    await vi.waitFor(() => {
      const tip = document.querySelector<HTMLElement>('[role="tooltip"]');
      expect(tip).not.toBeNull();
      expect(tip!.textContent).toContain('Copy link');
      expect(tip!.className).toContain('shadow-popover');
    });
  });

  it('switches active panel and aria-selected in HlmTabs', async () => {
    const { el, fixture } = await show(TabsHost);
    const triggers = [...el.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    expect(triggers[0].getAttribute('aria-selected')).toBe('true');
    expect(triggers[1].getAttribute('aria-selected')).toBe('false');
    expect(el.textContent).toContain('Overview content');

    triggers[1].click();
    await fixture.whenStable();
    expect(triggers[0].getAttribute('aria-selected')).toBe('false');
    expect(triggers[1].getAttribute('aria-selected')).toBe('true');
    expect(el.textContent).toContain('Billing content');
  });

  it('selects a date in HlmCalendar', async () => {
    const { app, el, fixture } = await show(CalendarHost);
    const day10 = [...el.querySelectorAll<HTMLButtonElement>('[role="gridcell"]:not([data-outside])')].find(
      (cell) => cell.textContent?.trim() === '10',
    )!;
    day10.click();
    await fixture.whenStable();
    expect(app.selected()?.getDate()).toBe(10);
    expect(app.selected()?.getMonth()).toBe(11);
  });

  it('selects start and end dates in HlmCalendarRange', async () => {
    const { app, el, fixture } = await show(CalendarRangeHost);
    const cells = () => [...el.querySelectorAll<HTMLButtonElement>('[role="gridcell"]:not([data-outside])')];
    cells().find((cell) => cell.textContent?.trim() === '5')!.click();
    await fixture.whenStable();
    cells().find((cell) => cell.textContent?.trim() === '12')!.click();
    await fixture.whenStable();
    expect(app.start()?.getDate()).toBe(5);
    expect(app.end()?.getDate()).toBe(12);
  });

  it('names every day of HlmCalendar in full, and its weekdays', async () => {
    const { el } = await show(CalendarHost);
    const day = el.querySelector('[role="gridcell"][aria-label*=" 10 "]:not([data-outside])')!;
    expect(day.getAttribute('aria-label')).toMatch(/^Thursday, 10 .*2026/);
    expect(el.querySelector('thead')!.hasAttribute('aria-hidden')).toBe(false);
    const grid = el.querySelector('[role="grid"]')!;
    expect(grid.getAttribute('aria-label')).toContain('2026');
  });

  it('keeps names, the month announcement and the limits with month and year menus', async () => {
    const { el, fixture } = await show(CalendarMenusHost);
    const menus = [...el.querySelectorAll<HTMLButtonElement>('[role="combobox"]')];
    expect(menus.map((menu) => menu.getAttribute('aria-label'))).toEqual(['Month', 'Year']);

    expect(el.querySelector('[role="grid"]')!.getAttribute('aria-label')).toContain('2000');
    const heading = el.querySelector('[aria-live]')!;
    expect(heading.getAttribute('aria-live')).toBe('polite');
    expect(heading.textContent).toContain('2000');

    menus[1].click();
    await fixture.whenStable();
    const years = [...document.querySelectorAll('[role="option"]')].map((option) => option.textContent!.trim());
    expect([years[0], years.at(-1), years.length]).toEqual(['1940', '2005', 66]);
  });

  it('names each grid of HlmCalendarRange with month and year menus', async () => {
    const { el } = await show(RangeMenusHost);
    const names = [...el.querySelectorAll('[role="grid"]')].map(
      (grid) => document.getElementById(grid.getAttribute('aria-labelledby')!)!.textContent,
    );
    expect(names).toEqual([expect.stringContaining('2026'), expect.stringContaining('2027')]);
    expect(el.querySelector('[role="gridcell"]')!.getAttribute('aria-label')).toMatch(/^Sunday, /);
  });

  it('selects multiple options in HlmSelectMultiple', async () => {
    const { app, el, fixture } = await show(SelectMultipleHost);
    el.querySelector<HTMLButtonElement>('[data-slot="select-trigger"]')!.click();
    await fixture.whenStable();

    const options = [...document.querySelectorAll<HTMLElement>('[role="option"]')];
    const list = document.querySelector('[role="listbox"]')!;
    expect(list.getAttribute('aria-multiselectable')).toBe('true');
    expect(list.getAttribute('aria-labelledby')).toBe(el.querySelector('[data-slot="select-trigger"]')!.id);
    expect(options.length).toBe(2);
    options[0].click();
    await fixture.whenStable();
    options[1].click();
    await fixture.whenStable();
    expect(app.chosen()).toEqual(['alpha', 'beta']);
  });

  it('renders prefix and suffix addons alongside input in HlmInputGroup', async () => {
    const { el } = await show(InputGroupHost);
    const group = el.querySelector('[data-slot="input-group"]')!;
    const addons = group.querySelectorAll('[data-slot="input-group-addon"]');
    const input = group.querySelector('input[data-slot="input-group-control"]');
    expect(addons.length).toBe(2);
    expect(addons[0].textContent?.trim()).toBe('https://');
    expect(addons[1].textContent?.trim()).toBe('Check');
    expect(input).not.toBeNull();
  });
});
