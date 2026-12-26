import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { ArcAuthScreens, type AuthSubmitPayload } from './auth-screens';

@Component({ imports: [ArcAuthScreens], template: '<arc-auth-screens mode="sign-up" /><arc-auth-screens mode="sign-up" />' })
class TwoForms {}

it('connects every label to its own field, also with two forms on a page', async () => {
  const fixture = TestBed.createComponent(TwoForms);
  await fixture.whenStable();
  const page: HTMLElement = fixture.nativeElement;
  const labels = [...page.querySelectorAll<HTMLLabelElement>('label[for]')];
  expect(labels.length).toBeGreaterThan(5);
  for (const label of labels) {
    const fields = page.querySelectorAll(`[id="${label.htmlFor}"]`);
    expect(fields.length).toBe(1);
    expect(label.closest('arc-auth-screens')).toBe(fields[0].closest('arc-auth-screens'));
  }
});

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcAuthScreens);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const sent: AuthSubmitPayload[] = [];
  fixture.componentInstance.authSubmit.subscribe((payload) => sent.push(payload));
  return {
    el,
    sent,
    type(selector: string, value: string) {
      const field = el.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    },
    submit() {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
    },
    async click(text: string) {
      [...el.querySelectorAll('button')].find((button) => button.textContent?.trim() === text)!.click();
      await fixture.whenStable();
    },
  };
}

it('signs in with any existing password, but asks for 8 characters in a new one', () => {
  const signIn = render();
  signIn.type('[type=email]', 'maya@example.com');
  signIn.submit();
  expect(signIn.el.textContent).toContain('Enter your password.');
  signIn.type('[type=password]', 'short1');
  signIn.submit();
  expect(signIn.sent).toEqual([{ mode: 'sign-in', email: 'maya@example.com', password: 'short1', rememberMe: true }]);

  const signUp = render({ mode: 'sign-up' });
  signUp.type('[type=password]', 'short1');
  signUp.submit();
  expect(signUp.el.textContent).toContain('Use at least 8 characters.');
  expect(signUp.sent).toEqual([]);
});

it('describes a wrong field with its error', () => {
  const { el, submit } = render();
  const email = el.querySelector('[type=email]')!;
  expect(email.hasAttribute('aria-describedby')).toBe(false);
  submit();
  expect(el.querySelector(`[id="${email.getAttribute('aria-describedby')}"]`)!.textContent).toBe('Enter a valid email address.');
});

it('clears the errors when the switch above the form changes the mode', async () => {
  const { el, submit, click } = render();
  submit();
  expect(el.textContent).toContain('Enter a valid email address.');
  await click('Sign up');
  expect(el.textContent).toContain('Create your account');
  expect(el.textContent).not.toContain('Enter a valid email address.');
});
