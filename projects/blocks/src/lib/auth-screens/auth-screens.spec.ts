import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { ArcAuthScreens } from './auth-screens';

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
