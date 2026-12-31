import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcTagInput } from './tag-input';

describe('ArcTagInput', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('adds tags on Enter and comma, prevents duplicates, and removes with Backspace or button', () => {
    const fixture = TestBed.createComponent(ArcTagInput);
    fixture.componentRef.setInput('value', ['Angular']);
    fixture.componentRef.setInput('suggestions', ['Angular', 'Signals', 'Tailwind']);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const added: string[] = [];
    const removed: string[] = [];
    fixture.componentInstance.added.subscribe((t) => added.push(t));
    fixture.componentInstance.removed.subscribe((t) => removed.push(t));

    // Duplicate blocked
    input.value = 'angular';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['Angular']);
    expect(el.textContent).toContain('already added');

    // Comma commits multiple parts
    input.value = 'Signals,';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['Angular', 'Signals']);
    expect(added).toEqual(['Signals']);

    // Suggestion click adds
    const suggestion = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Tailwind'))!;
    suggestion.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['Angular', 'Signals', 'Tailwind']);

    // Backspace on empty removes last
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['Angular', 'Signals']);
    expect(removed).toEqual(['Tailwind']);

    // Remove button removes specific tag
    (el.querySelector('button[aria-label="Remove Angular"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['Signals']);
  });

  it('enforces maxTags limit and shows feedback', () => {
    const fixture = TestBed.createComponent(ArcTagInput);
    fixture.componentRef.setInput('value', ['One', 'Two']);
    fixture.componentRef.setInput('maxTags', 2);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    expect(input.placeholder).toBe('Limit reached');

    input.value = 'Three';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toEqual(['One', 'Two']);
    expect(el.textContent).toContain('Maximum of 2 tags reached.');

    // The field still works, so the keyboard can make room again.
    expect(input.disabled).toBe(false);
    input.value = '';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    expect(fixture.componentInstance.value()).toEqual(['One']);
  });

  it('leaves Enter to the keyboard while a word is composed', () => {
    const fixture = TestBed.createComponent(ArcTagInput);
    fixture.detectChanges();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    input.value = 'にほ';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229 }));
    expect(fixture.componentInstance.value()).toEqual([]);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(fixture.componentInstance.value()).toEqual(['にほ']);
  });

  it('keeps the focus inside when the pressed button goes away', async () => {
    const fixture = TestBed.createComponent(ArcTagInput);
    fixture.componentRef.setInput('suggestions', ['Signals', 'Tailwind']);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const press = async (name: string) => {
      const button = [...el.querySelectorAll('button')].find((b) => (b.ariaLabel ?? b.textContent)?.includes(name))!;
      button.focus();
      button.click();
      await fixture.whenStable();
      return document.activeElement;
    };
    expect((await press('Tailwind'))?.textContent).toContain('Signals');
    expect(await press('Signals')).toBe(el.querySelector('input'));
    expect((await press('Remove Signals'))?.getAttribute('aria-label')).toBe('Remove Tailwind');
    expect(await press('Remove Tailwind')).toBe(el.querySelector('input'));
  });

  it('takes its words from labels', () => {
    const fixture = TestBed.createComponent(ArcTagInput);
    fixture.componentRef.setInput('value', ['Rot']);
    fixture.componentRef.setInput('maxTags', 1);
    fixture.componentRef.setInput('labels', { full: 'Voll', remove: (tag: string) => `${tag} entfernen` });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('input')?.placeholder).toBe('Voll');
    expect(el.querySelector('button')?.getAttribute('aria-label')).toBe('Rot entfernen');
  });
});
