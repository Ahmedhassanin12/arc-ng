import { Component, Directive, HostAttributeToken, inject, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, FormsModule, NG_VALIDATORS, NgForm, ReactiveFormsModule, type AbstractControl, type Validator } from '@angular/forms';
import { disabled, form, FormField, FormRoot, validate, type SchemaPath } from '@angular/forms/signals';
import { HlmCheckboxImports } from '@arc-ng/ui/checkbox';
import { HlmDatePickerImports } from '@arc-ng/ui/date-picker';
import { HlmFieldImports } from '@arc-ng/ui/field';
import { HlmInputImports } from '@arc-ng/ui/input';
import { HlmRadioGroupImports } from '@arc-ng/ui/radio-group';
import { HlmSelectImports } from '@arc-ng/ui/select';
import { HlmSliderImports } from '@arc-ng/ui/slider';
import { HlmSwitchImports } from '@arc-ng/ui/switch';
import { HlmTextareaImports } from '@arc-ng/ui/textarea';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ArcSegmented } from './segmented';

/** The form refuses these first values, so every control starts with an error that waits to be shown. */
const OLD = {
  input: 'old',
  textarea: 'old',
  checkbox: false,
  switch: false,
  radio: 'a',
  select: 'a',
  slider: [20],
  segmented: 'a',
  date: new Date(2027, 0, 1),
};
const NEW: Values = {
  input: 'new',
  textarea: 'new',
  checkbox: true,
  switch: true,
  radio: 'b',
  select: 'b',
  slider: [60],
  segmented: 'b',
  date: new Date(2027, 0, 20),
};
type Values = typeof OLD;
type Name = keyof Values;
const NAMES = Object.keys(OLD) as Name[];

const isOld = (name: Name, value: unknown) => String(value) === String(OLD[name]);
const OPTIONS = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];
const CONTROLS = [
  ArcSegmented,
  HlmCheckboxImports,
  HlmDatePickerImports,
  HlmFieldImports,
  HlmInputImports,
  HlmRadioGroupImports,
  HlmSelectImports,
  HlmSliderImports,
  HlmSwitchImports,
  HlmTextareaImports,
];

/** What the tests ask of each kind of form. */
interface Host {
  value(name: Name): unknown;
  touched(name: Name): boolean;
  write(values: Values): void;
  disable(off: boolean): void;
}

@Component({
  imports: [CONTROLS, ReactiveFormsModule],
  template: `
    <form [formGroup]="group" (ngSubmit)="group.markAllAsTouched()">
      <hlm-field id="input"><input hlmInput formControlName="input" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="textarea"><textarea hlmTextarea formControlName="textarea"></textarea><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="checkbox"><hlm-checkbox formControlName="checkbox" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="switch"><hlm-switch formControlName="switch" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="radio">
        <hlm-radio-group formControlName="radio"><label><hlm-radio value="a" /> A</label><label><hlm-radio value="b" /> B</label></hlm-radio-group>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="select">
        <hlm-select formControlName="select">
          <hlm-select-trigger><hlm-select-value /></hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal><hlm-select-item value="a">a</hlm-select-item><hlm-select-item value="b">b</hlm-select-item></hlm-select-content>
        </hlm-select>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="slider"><hlm-slider formControlName="slider" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="segmented"><arc-segmented formControlName="segmented" [options]="options" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="date">
        <hlm-date-picker formControlName="date"><hlm-date-picker-trigger>Date</hlm-date-picker-trigger></hlm-date-picker>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
    </form>
  `,
})
class ReactiveHost implements Host {
  readonly options = OPTIONS;
  readonly group = new FormGroup(
    Object.fromEntries(
      NAMES.map((name) => [name, new FormControl<unknown>(OLD[name], ({ value }) => (isOld(name, value) ? { old: true } : null))]),
    ),
  );

  value = (name: Name) => this.group.controls[name].value;
  touched = (name: Name) => this.group.controls[name].touched;
  write = (values: Values) => this.group.setValue(values);
  disable = (off: boolean) => (off ? this.group.disable() : this.group.enable());
}

@Directive({ selector: '[old]', providers: [{ provide: NG_VALIDATORS, useExisting: RefusesOld, multi: true }] })
class RefusesOld implements Validator {
  private readonly name = inject(new HostAttributeToken('name')) as Name;
  validate = ({ value }: AbstractControl) => (isOld(this.name, value) ? { old: true } : null);
}

@Component({
  imports: [CONTROLS, FormsModule, RefusesOld],
  template: `
    <form>
      <hlm-field id="input"><input hlmInput name="input" old [ngModel]="data().input" (ngModelChange)="set('input', $event)" [disabled]="off()" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="textarea"><textarea hlmTextarea name="textarea" old [ngModel]="data().textarea" (ngModelChange)="set('textarea', $event)" [disabled]="off()"></textarea><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="checkbox"><hlm-checkbox name="checkbox" old [ngModel]="data().checkbox" (ngModelChange)="set('checkbox', $event)" [disabled]="off()" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="switch"><hlm-switch name="switch" old [ngModel]="data().switch" (ngModelChange)="set('switch', $event)" [disabled]="off()" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="radio">
        <hlm-radio-group name="radio" old [ngModel]="data().radio" (ngModelChange)="set('radio', $event)" [disabled]="off()"><label><hlm-radio value="a" /> A</label><label><hlm-radio value="b" /> B</label></hlm-radio-group>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="select">
        <hlm-select name="select" old [ngModel]="data().select" (ngModelChange)="set('select', $event)" [disabled]="off()">
          <hlm-select-trigger><hlm-select-value /></hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal><hlm-select-item value="a">a</hlm-select-item><hlm-select-item value="b">b</hlm-select-item></hlm-select-content>
        </hlm-select>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="slider"><hlm-slider name="slider" old [ngModel]="data().slider" (ngModelChange)="set('slider', $event)" [disabled]="off()" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="segmented"><arc-segmented name="segmented" old [ngModel]="data().segmented" (ngModelChange)="set('segmented', $event)" [disabled]="off()" [options]="options" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="date">
        <hlm-date-picker name="date" old [ngModel]="data().date" (ngModelChange)="set('date', $event)" [disabled]="off()"><hlm-date-picker-trigger>Date</hlm-date-picker-trigger></hlm-date-picker>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
    </form>
  `,
})
class ModelHost implements Host {
  readonly options = OPTIONS;
  readonly off = signal(false);
  readonly data = signal<Values>({ ...OLD });
  private readonly ngForm = viewChild.required(NgForm);

  protected set = (name: Name, value: unknown) => this.data.update((data) => ({ ...data, [name]: value }));
  value = (name: Name) => this.data()[name];
  touched = (name: Name) => this.ngForm().controls[name].touched;
  write = (values: Values) => this.data.set({ ...values });
  disable = (off: boolean) => this.off.set(off);
}

@Component({
  imports: [CONTROLS, FormField, FormRoot],
  template: `
    <form [formRoot]="form">
      <hlm-field id="input"><input hlmInput [formField]="form.input" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="textarea"><textarea hlmTextarea [formField]="form.textarea"></textarea><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="checkbox"><hlm-checkbox [formField]="form.checkbox" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="switch"><hlm-switch [formField]="form.switch" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="radio">
        <hlm-radio-group [formField]="form.radio"><label><hlm-radio value="a" /> A</label><label><hlm-radio value="b" /> B</label></hlm-radio-group>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="select">
        <hlm-select [formField]="form.select">
          <hlm-select-trigger><hlm-select-value /></hlm-select-trigger>
          <hlm-select-content *hlmSelectPortal><hlm-select-item value="a">a</hlm-select-item><hlm-select-item value="b">b</hlm-select-item></hlm-select-content>
        </hlm-select>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
      <hlm-field id="slider"><hlm-slider [formField]="form.slider" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="segmented"><arc-segmented [formField]="form.segmented" [options]="options" /><hlm-field-error>Change it</hlm-field-error></hlm-field>
      <hlm-field id="date">
        <hlm-date-picker [formField]="form.date"><hlm-date-picker-trigger>Date</hlm-date-picker-trigger></hlm-date-picker>
        <hlm-field-error>Change it</hlm-field-error>
      </hlm-field>
    </form>
  `,
})
class SignalHost implements Host {
  readonly options = OPTIONS;
  readonly off = signal(false);
  readonly data = signal<Values>({ ...OLD });
  readonly form = form(
    this.data,
    (path) => {
      disabled(path, () => this.off());
      for (const name of NAMES) validate(path[name] as SchemaPath<unknown>, ({ value }) => (isOld(name, value()) ? { kind: 'old' } : null));
    },
    { submission: { action: async () => undefined } },
  );

  value = (name: Name) => this.data()[name];
  touched = (name: Name) => this.form[name]().touched();
  write = (values: Values) => this.data.set({ ...values });
  disable = (off: boolean) => this.off.set(off);
}

/** The element that takes focus. */
const FOCUS: Record<Name, string> = {
  input: 'input',
  textarea: 'textarea',
  checkbox: 'button',
  switch: 'button',
  radio: 'input',
  select: 'button',
  slider: '[role=slider]',
  segmented: 'button',
  date: 'button',
};

/** What a person sees as the value. */
const seen = (name: Name, area: HTMLElement): unknown => {
  const all = <T extends HTMLElement>(selector: string) => [...area.querySelectorAll<T>(selector)];
  switch (name) {
    case 'input':
    case 'textarea':
      return all<HTMLInputElement>(FOCUS[name])[0].value;
    case 'checkbox':
    case 'switch':
      return all('button')[0].getAttribute('aria-checked') === 'true';
    case 'radio':
      return all<HTMLInputElement>('input').find((radio) => radio.checked)?.value;
    case 'select':
    case 'date':
      return all('button')[0].textContent!.trim();
    case 'slider':
      return [Number(all('[role=slider]')[0].getAttribute('aria-valuenow'))];
    case 'segmented':
      return all('[aria-checked=true]')[0]?.textContent!.trim().toLowerCase();
  }
};

/** Chooses another value, as a person would. */
async function choose(name: Name, area: HTMLElement, settle: () => Promise<unknown>) {
  const target = area.querySelector<HTMLInputElement>(FOCUS[name])!;
  if (name === 'input' || name === 'textarea') {
    target.value = 'typed';
    target.dispatchEvent(new Event('input', { bubbles: true }));
  } else if (name === 'slider') {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  } else if (name === 'radio' || name === 'segmented') {
    area.querySelectorAll<HTMLElement>(FOCUS[name])[1].click();
  } else {
    target.click();
  }
  await settle();
  if (name !== 'select' && name !== 'date') return;
  const text = name === 'select' ? 'b' : '20';
  const choice = [...document.querySelectorAll<HTMLElement>('.cdk-overlay-container :is([role=option], [brnCalendarCellButton])')];
  choice.find((option) => option.textContent!.trim() === text)!.click();
  await settle();
}

// The test page has no layout, so it lacks these two.
beforeAll(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  Element.prototype.scrollIntoView ??= () => undefined;
});
afterEach(() => document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren()));

describe.each([
  ['formControlName', ReactiveHost],
  ['ngModel', ModelHost],
  ['formField', SignalHost],
] as const)('with %s', (_kind, type) => {
  async function show(name: Name) {
    const fixture = TestBed.createComponent<Host>(type);
    document.body.append(fixture.nativeElement);
    const settle = async () => {
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    };
    await settle();
    const area = fixture.nativeElement.querySelector(`#${name}`) as HTMLElement;
    const target = () => area.querySelector<HTMLInputElement>(FOCUS[name])!;
    const error = () => !area.querySelector<HTMLElement>('hlm-field-error')!.hidden;
    const marked = () => !!area.querySelector('[aria-invalid=true]');
    return { host: fixture.componentInstance, area, target, error, marked, settle };
  }

  it('shows every error when the form is sent', async () => {
    const { area, settle } = await show('input');
    const root = area.closest('form')!;
    const errors = () => [...root.querySelectorAll<HTMLElement>('hlm-field-error')].filter((error) => !error.hidden).length;
    expect(errors()).toBe(0);
    root.dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
    expect(errors()).toBe(NAMES.length);
  });

  it.each(NAMES)('%s shows the value of the form and gives back a new one', async (name) => {
    const { host, area, settle } = await show(name);
    const before = seen(name, area);
    if (name !== 'date') expect(before).toEqual(OLD[name]);
    host.write(NEW);
    await settle();
    if (name === 'date') expect(seen(name, area)).not.toBe(before);
    else expect(seen(name, area)).toEqual(NEW[name]);

    host.write(OLD);
    await settle();
    await choose(name, area, settle);
    expect(isOld(name, host.value(name))).toBe(false);
    expect(typeof host.value(name)).toBe(typeof OLD[name]);
    expect(seen(name, area)).not.toEqual(before);
  });

  it.each(NAMES)('%s cannot be used while the form is disabled', async (name) => {
    const { host, area, target, settle } = await show(name);
    const isOff = () => target().disabled || target().getAttribute('aria-disabled') === 'true' || !!target().closest('[aria-disabled=true]');
    expect(isOff()).toBe(false);
    host.disable(true);
    await settle();
    expect(isOff()).toBe(true);
    if (name !== 'input' && name !== 'textarea' && name !== 'select' && name !== 'date') {
      await choose(name, area, settle);
      expect(isOld(name, host.value(name))).toBe(true);
    }
    host.disable(false);
    await settle();
    expect(isOff()).toBe(false);
  });

  it.each(NAMES)('%s shows its error once it was used, until it is right', async (name) => {
    const { host, area, target, error, marked, settle } = await show(name);
    expect([host.touched(name), error(), marked()]).toEqual([false, false, false]);
    target().focus();
    target().blur();
    await settle();
    expect([host.touched(name), error(), marked()]).toEqual([true, true, true]);
    await choose(name, area, settle);
    await vi.waitFor(() => expect([error(), marked()]).toEqual([false, false]));
  });
});
