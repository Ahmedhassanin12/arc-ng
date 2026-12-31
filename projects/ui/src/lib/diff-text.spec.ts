import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcDiffText } from './diff-text';

describe('ArcDiffText', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('highlights word-level deletions and insertions and shows summary counts', () => {
    const fixture = TestBed.createComponent(ArcDiffText);
    fixture.componentRef.setInput('before', 'Build simple Angular screens');
    fixture.componentRef.setInput('after', 'Build polished Angular apps');
    fixture.componentRef.setInput('showSummary', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('del')?.textContent).toBe('simple');
    expect(el.querySelector('ins')?.textContent).toBe('polished');
    expect(el.textContent).toContain('-2 removed');
    expect(el.textContent).toContain('+2 added');
  });

  it('renders side-by-side split view and empty state cleanly', () => {
    const fixture = TestBed.createComponent(ArcDiffText);
    fixture.componentRef.setInput('before', 'Old copy');
    fixture.componentRef.setInput('after', 'New copy');
    fixture.componentRef.setInput('view', 'split');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Original');
    expect(el.textContent).toContain('Updated');

    fixture.componentRef.setInput('before', '  ');
    fixture.componentRef.setInput('after', '');
    fixture.detectChanges();
    expect(el.textContent).toContain('No text to compare.');
  });

  const render = (before: string, after: string) => {
    const fixture = TestBed.createComponent(ArcDiffText);
    fixture.componentRef.setInput('before', before);
    fixture.componentRef.setInput('after', after);
    fixture.componentRef.setInput('showSummary', true);
    fixture.detectChanges();
    const body = (fixture.nativeElement as HTMLElement).querySelector('p')!;
    const without = (tag: string) => [...body.children].filter((e) => e.localName !== tag).map((e) => e.textContent).join('');
    return { el: fixture.nativeElement as HTMLElement, body, before: without('ins'), after: without('del') };
  };

  it('keeps line breaks and adds no spaces of its own', () => {
    const texts = ['Hello team,\n\nThe build is ready.\n  - docs', 'Hello all,\n\nThe new build is ready.\n  - docs'];
    const { body, before, after } = render(texts[0], texts[1]);
    expect(body.classList).toContain('whitespace-pre-wrap');
    expect(before).toBe(texts[0]);
    expect(after).toBe(texts[1]);
    expect(body.textContent).toContain('all,\n\nThe ');
  });

  it('compares long texts piece by piece without losing a word', () => {
    const words = Array.from({ length: 6000 }, (_, i) => (i % 3 ? `word${i}` : 'the'));
    const changed = words.map((word, i) => (i % 50 === 7 ? 'changed' : word));
    const { el, before, after } = render(words.join(' '), changed.join(' '));
    expect(before).toBe(words.join(' '));
    expect(after).toBe(changed.join(' '));
    expect(el.textContent).toContain('-120 removed');
    expect(el.textContent).toContain('+120 added');
  });

  it('shows two long texts with nothing in common as replaced', () => {
    const { before, after } = render('old '.repeat(1500).trim(), 'new '.repeat(1500).trim());
    expect(before).toBe('old '.repeat(1500).trim());
    expect(after).toBe('new '.repeat(1500).trim());
  });

  it('says where a change starts and ends, in the words of the app', () => {
    const fixture = TestBed.createComponent(ArcDiffText);
    fixture.componentRef.setInput('before', 'old text');
    fixture.componentRef.setInput('after', 'new text');
    fixture.componentRef.setInput('showSummary', true);
    fixture.componentRef.setInput('labels', { removedStart: ' entfernt: ', added: (count: number) => `${count} neu` });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('del')?.dataset['start']).toBe(' entfernt: ');
    expect(el.querySelector('ins')?.dataset['start']).toBe(' added: ');
    expect(el.textContent).toContain('1 neu');
  });
});
