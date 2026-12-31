import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, disabled, form, max, required } from '@angular/forms/signals';
import { HlmFieldImports } from '@arc-ng/ui/field';
import { HlmInputOtp } from '@arc-ng/ui/input-otp';
import { describe, expect, it } from 'vitest';
import { ArcNumberInput } from './number-input';
import { ArcTagInput } from './tag-input';

const CONTROLS = [ArcNumberInput, HlmFieldImports, HlmInputOtp];

@Component({
  imports: [CONTROLS, ReactiveFormsModule],
  template: `
    <hlm-field><label hlmFieldLabel>Seats</label><arc-number-input [formControl]="seats" /><hlm-field-error>Enter seats</hlm-field-error></hlm-field>
    <hlm-field><label hlmFieldLabel>Code</label><hlm-input-otp [length]="4" [formControl]="code" /><hlm-field-error>Enter code</hlm-field-error></hlm-field>
  `,
})
class ReactiveHost {
  readonly seats = new FormControl<number | null>(3, Validators.required);
  readonly code = new FormControl('12', { nonNullable: true, validators: Validators.minLength(4) });
}

@Component({
  imports: [CONTROLS, FormField],
  template: `
    <arc-number-input label="Seats" [formField]="form.seats" />
    <hlm-input-otp label="Code" [length]="4" [formField]="form.code" />
  `,
})
class SignalHost {
  readonly off = signal(false);
  readonly data = signal({ seats: 3 as number | null, code: '12' });
  readonly form = form(this.data, (path) => {
    required(path.seats);
    max(path.seats, 10);
    disabled(path, () => this.off());
  });
}

@Component({
  imports: [CONTROLS, FormsModule],
  template: `
    <arc-number-input label="Seats" [(ngModel)]="seats" />
    <hlm-input-otp label="Code" [length]="4" [(ngModel)]="code" />
  `,
})
class ModelHost {
  readonly seats = signal<number | null>(3);
  readonly code = signal('12');
}

async function render<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const el = fixture.nativeElement as HTMLElement;
  const [seats, code] = el.querySelectorAll('input');
  const enter = async (input: HTMLInputElement, text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('blur'));
    await settle();
  };
  return { host: fixture.componentInstance, el, seats, code, enter, settle };
}

describe('number input and one-time code in forms', () => {
  it('work with formControl: value, touched, error, label and disabled', async () => {
    const { host, el, seats, code, enter, settle } = await render(ReactiveHost);
    expect([seats.value, code.value]).toEqual(['3', '12']);
    expect(el.querySelectorAll('label')[0].htmlFor).toBe(seats.id);
    expect(el.querySelectorAll('label')[1].htmlFor).toBe(code.id);
    await enter(seats, '');
    await enter(code, '1');
    expect(host.seats.value).toBeNull();
    expect(host.code.value).toBe('1');
    expect(host.seats.touched && host.code.touched).toBe(true);
    expect(el.textContent).toContain('Enter seats');
    expect(el.textContent).toContain('Enter code');
    for (const input of [seats, code]) {
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBeTruthy();
    }
    host.seats.disable();
    host.code.disable();
    await settle();
    expect(seats.disabled && code.disabled).toBe(true);
  });

  it('work with formField, which also passes the highest number on', async () => {
    const { host, seats, code, enter, settle } = await render(SignalHost);
    expect(seats.getAttribute('aria-valuemax')).toBe('10');
    await enter(seats, '50');
    await enter(code, '1234');
    expect(host.data()).toEqual({ seats: 10, code: '1234' });
    expect(host.form.seats().touched()).toBe(true);
    host.off.set(true);
    await settle();
    expect(seats.disabled && code.disabled).toBe(true);
  });

  it('work with ngModel', async () => {
    const { host, seats, code, enter } = await render(ModelHost);
    expect([seats.value, code.value]).toEqual(['3', '12']);
    await enter(seats, '8');
    await enter(code, '4321');
    expect([host.seats(), host.code()]).toEqual([8, '4321']);
  });
});

@Component({
  imports: [ArcTagInput, HlmFieldImports, ReactiveFormsModule],
  template: `
    <hlm-field>
      <label hlmFieldLabel>Skills</label>
      <arc-tag-input [suggestions]="['Signals']" [formControl]="skills" />
      <hlm-field-error>Add a skill</hlm-field-error>
    </hlm-field>
  `,
})
class TagsReactiveHost {
  readonly skills = new FormControl<readonly string[] | null>(['Angular'], Validators.required);
}

@Component({
  imports: [ArcTagInput, FormField, FormsModule],
  template: `<arc-tag-input label="Skills" [formField]="form.skills" /><arc-tag-input label="Topics" [(ngModel)]="topics" />`,
})
class TagsOtherHost {
  readonly data = signal({ skills: ['Angular'] as readonly string[] });
  readonly form = form(this.data);
  readonly topics = signal<readonly string[]>(['CSS']);
}

describe('tag input in forms', () => {
  it('works with formControl: value, label, touched, error, reset and disabled', async () => {
    const { host, el, settle } = await render(TagsReactiveHost);
    document.body.append(el);
    const input = el.querySelector('input')!;
    const button = (name: string) => [...el.querySelectorAll('button')].find((b) => (b.ariaLabel ?? b.textContent)?.includes(name))!;
    expect(el.querySelector('label')?.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);

    // Moving between the tags, the suggestions and the field is not leaving it.
    button('Signals').focus();
    button('Signals').click();
    await settle();
    expect(host.skills.value).toEqual(['Angular', 'Signals']);
    button('Remove Signals').focus();
    button('Remove Signals').click();
    await settle();
    button('Remove Angular').click();
    await settle();
    expect(host.skills.value).toEqual([]);
    expect(document.activeElement).toBe(input);
    expect(host.skills.touched).toBe(false);

    input.blur();
    await settle();
    expect(host.skills.touched).toBe(true);
    expect(el.textContent).toContain('Add a skill');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ').every((id) => !!document.getElementById(id))).toBe(true);

    host.skills.reset();
    await settle();
    button('Signals').click();
    await settle();
    expect(host.skills.value).toEqual(['Signals']);
    host.skills.disable();
    await settle();
    expect(input.disabled).toBe(true);
    el.remove();
  });

  it('works with formField and ngModel', async () => {
    const { host, el, settle } = await render(TagsOtherHost);
    const [skills, topics] = el.querySelectorAll('input');
    for (const input of [skills, topics]) {
      input.value = 'New,';
      input.dispatchEvent(new Event('input'));
    }
    skills.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await settle();
    expect(host.data().skills).toEqual(['Angular', 'New']);
    expect(host.form.skills().touched()).toBe(true);
    expect(host.topics()).toEqual(['CSS', 'New']);
  });
});
