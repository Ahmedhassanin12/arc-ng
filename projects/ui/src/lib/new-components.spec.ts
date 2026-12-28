import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HlmAlertImports } from '@arc-ng/ui/alert';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmCheckboxImports } from '@arc-ng/ui/checkbox';
import { HlmCollapsibleImports } from '@arc-ng/ui/collapsible';
import { HlmFieldImports } from '@arc-ng/ui/field';
import { HlmInputImports } from '@arc-ng/ui/input';
import { HlmProgressImports } from '@arc-ng/ui/progress';
import { HlmRadioGroupImports } from '@arc-ng/ui/radio-group';
import { HlmSheetImports } from '@arc-ng/ui/sheet';
import { HlmSwitchImports } from '@arc-ng/ui/switch';

async function show<T>(type: new () => T): Promise<{ app: T; el: HTMLElement; fixture: ComponentFixture<T> }> {
  const fixture = TestBed.createComponent(type);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  return { app: fixture.componentInstance, el: fixture.nativeElement, fixture };
}

afterEach(() => document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren()));

@Component({
  imports: [HlmFieldImports, HlmInputImports, ReactiveFormsModule],
  template: `
    <hlm-field>
      <label hlmFieldLabel>Billing email</label>
      <input hlmInput type="email" [formControl]="email" />
      <p hlmFieldDescription>Invoices go here.</p>
      <hlm-field-error validator="required">Enter an email address</hlm-field-error>
      <hlm-field-error validator="email">Add the ending, such as .com</hlm-field-error>
    </hlm-field>
  `,
})
class EmailField {
  readonly email = new FormControl('', [Validators.required, Validators.email]);
}

@Component({
  imports: [HlmFieldImports, HlmInputImports],
  template: `<hlm-field><label hlmFieldLabel for="city">City</label><input hlmInput id="city" /></hlm-field>`,
})
class OwnId {}

@Component({
  imports: [HlmFieldImports, HlmCheckboxImports, HlmSwitchImports],
  template: `
    <hlm-field><label hlmFieldLabel>Updates</label><hlm-checkbox /><p hlmFieldDescription id="a">Once a month</p></hlm-field>
    <hlm-field><label hlmFieldLabel>Backups</label><hlm-switch aria-describedby="own" /><p hlmFieldDescription id="b">Every night</p></hlm-field>
  `,
})
class Choices {}

@Component({
  imports: [HlmAlertImports],
  template: `
    <div hlmAlert>Info</div>
    <div hlmAlert variant="success">Saved</div>
    <div hlmAlert variant="warning">Soon</div>
    <div hlmAlert variant="destructive">Failed</div>
    <div hlmAlert variant="destructive" role="note">Rule</div>
  `,
})
class Alerts {}

@Component({
  imports: [HlmProgressImports],
  template: `<hlm-progress aria-label="Import" [value]="done()" [max]="40"><hlm-progress-indicator tone="success" /></hlm-progress>`,
})
class Import {
  readonly done = signal<number | null>(10);
}

@Component({
  imports: [HlmRadioGroupImports, ReactiveFormsModule],
  template: `
    <hlm-radio-group aria-label="Billing" [formControl]="cycle">
      <label><hlm-radio value="month" /> Monthly</label>
      <label><hlm-radio value="year" /> Yearly</label>
      <label><hlm-radio value="trial" [disabled]="true" /> Trial</label>
    </hlm-radio-group>
  `,
})
class Billing {
  readonly cycle = new FormControl('month');
}

@Component({
  imports: [HlmCollapsibleImports],
  template: `
    <div hlmCollapsible [(expanded)]="open">
      <button hlmCollapsibleTrigger>Advanced settings</button>
      <div hlmCollapsibleContent>Region</div>
    </div>
  `,
})
class Advanced {
  readonly open = signal(false);
}

@Component({
  imports: [HlmButtonImports, HlmSheetImports],
  template: `
    <hlm-sheet side="right" (stateChanged)="changed($event)">
      <button hlmBtn hlmSheetTrigger>Filters</button>
      <hlm-sheet-content *hlmSheetPortal>
        <hlm-sheet-header><h2 hlmSheetTitle>Filter orders</h2></hlm-sheet-header>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
class Filters {
  readonly changed = vi.fn();
}

describe('field', () => {
  it('connects the label, help and the one error that applies', async () => {
    const { app, el, fixture } = await show(EmailField);
    const input = el.querySelector('input')!;
    const described = () => (input.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)!.textContent!.trim());
    expect(input.labels![0].textContent).toBe('Billing email');
    expect(described()).toEqual(['Invoices go here.']);
    expect(el.textContent).not.toContain('Enter an email address');

    app.email.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(described()).toEqual(['Invoices go here.', 'Enter an email address']);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    app.email.setValue('billing');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(described()).toEqual(['Invoices go here.', 'Add the ending, such as .com']);

    app.email.setValue('billing@northstar.example');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(described()).toEqual(['Invoices go here.']);
  });

  it('accepts an id of your own on the label and the control', async () => {
    const { el } = await show(OwnId);
    expect(el.querySelector('input')!.id).toBe('city');
    expect(el.querySelector('label')!.htmlFor).toBe('city');
  });

  it('describes a checkbox and a switch too', async () => {
    const { el } = await show(Choices);
    const [checkbox, toggle] = el.querySelectorAll('button');
    expect(checkbox.getAttribute('aria-describedby')).toBe('a');
    expect(toggle.getAttribute('aria-describedby')).toBe('own b');
    expect(checkbox.labels![0].textContent).toBe('Updates');
    expect(toggle.labels![0].textContent).toBe('Backups');
  });
});

it('alert: interrupts only for problems, and the role can be set', async () => {
  const { el } = await show(Alerts);
  expect([...el.children].map((alert) => alert.getAttribute('role'))).toEqual(['status', 'status', 'alert', 'alert', 'note']);
});

it('progress: says how much is done, or that it is not known', async () => {
  const { app, el, fixture } = await show(Import);
  const bar = el.querySelector('hlm-progress')!;
  const indicator = el.querySelector<HTMLElement>('hlm-progress-indicator')!;
  expect(bar.getAttribute('role')).toBe('progressbar');
  expect(bar.getAttribute('aria-valuenow')).toBe('10');
  expect(bar.getAttribute('aria-valuetext')).toBe('25%');
  expect(indicator.style.width).toBe('25%');
  expect(indicator.classList).toContain('bg-success');

  app.done.set(null);
  await fixture.whenStable();
  expect(bar.hasAttribute('aria-valuenow')).toBe(false);
  expect(indicator.classList).toContain('animate-indeterminate');
});

it('radio group: works in a form, by label, and draws its own circle', async () => {
  const { app, el, fixture } = await show(Billing);
  const inputs = [...el.querySelectorAll('input')];
  const checked = () => inputs.map((input) => input.checked);
  expect(el.querySelector('[role=radiogroup]')).not.toBeNull();
  expect(new Set(inputs.map((input) => input.name)).size).toBe(1);
  expect(el.querySelectorAll('hlm-radio-indicator').length).toBe(3);
  expect(checked()).toEqual([true, false, false]);

  el.querySelectorAll('label')[1].click();
  await fixture.whenStable();
  expect(app.cycle.value).toBe('year');
  expect(checked()).toEqual([false, true, false]);

  el.querySelectorAll('label')[2].click();
  await fixture.whenStable();
  expect(app.cycle.value).toBe('year');

  app.cycle.disable();
  fixture.detectChanges();
  await fixture.whenStable();
  expect(inputs.every((input) => input.disabled)).toBe(true);
});

it('collapsible: the button says whether the content is open, and hides it from everyone when closed', async () => {
  const { app, el, fixture } = await show(Advanced);
  const button = el.querySelector('button')!;
  const content = el.querySelector<HTMLElement>('[hlmCollapsibleContent]')!;
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(button.getAttribute('aria-controls')).toBe(content.id);
  expect(content.hasAttribute('inert')).toBe(true);

  button.click();
  await fixture.whenStable();
  expect(app.open()).toBe(true);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(content.hasAttribute('inert')).toBe(false);
});

it('sheet: opens from the side you ask for, has a name, and closes with Escape', async () => {
  const { app, el, fixture } = await show(Filters);
  const dialog = () => document.querySelector<HTMLElement>('[role=dialog]');
  expect(dialog()).toBeNull();
  el.querySelector('button')!.click();
  await fixture.whenStable();
  expect(document.getElementById(dialog()!.getAttribute('aria-labelledby')!)!.textContent).toBe('Filter orders');
  expect(document.querySelector('hlm-sheet-content')!.getAttribute('data-side')).toBe('right');

  document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true } as KeyboardEventInit));
  await vi.waitFor(() => expect(dialog()).toBeNull());
  expect(app.changed.mock.calls.flat()).toEqual(['open', 'closed']);
});
