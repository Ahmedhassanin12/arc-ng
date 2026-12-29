import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ArcMessageList, type ListMessage } from './message-list';

const TALK: readonly ListMessage[] = [
  { id: '1', role: 'user', text: 'Hello' },
  { id: '2', role: 'assistant', text: 'Hi, how can I help?' },
];

function render(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ArcMessageList);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const log = el.querySelector<HTMLElement>('[role=log]')!;
  // jsdom has no layout.
  Object.defineProperties(log, {
    scrollHeight: { value: 1000, configurable: true },
    clientHeight: { value: 300 },
  });
  return {
    fixture,
    el,
    log,
    jump: () => Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Latest message')),
    set(name: string, value: unknown) {
      fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
    },
    scrollTo(top: number) {
      log.scrollTop = top;
      log.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
    },
  };
}

describe('ArcMessageList', () => {
  it('names the author of each message for screen readers', () => {
    const { el } = render({ messages: TALK, assistantName: 'Helper' });
    expect(Array.from(el.querySelectorAll('li .sr-only')).map((s) => s.textContent)).toEqual(['You:', 'Helper:']);
  });

  it('keeps the hidden names inside its scroll area, so they cannot stretch the page', () => {
    const { log } = render({ messages: TALK });
    expect(log.querySelector('.sr-only')).toBeTruthy();
    expect(log.classList.contains('relative')).toBe(true);
  });

  it('follows new text until you scroll up, and back again', () => {
    const { log, jump, set, scrollTo } = render({ messages: TALK });
    set('messages', [...TALK, { id: '3', role: 'assistant', text: 'More', status: 'streaming' }]);
    expect(log.scrollTop).toBe(1000);
    scrollTo(200);
    set('messages', [...TALK, { id: '3', role: 'assistant', text: 'More text', status: 'streaming' }]);
    expect(log.scrollTop).toBe(200);
    jump()!.click();
    expect(log.scrollTop).toBe(1000);
  });

  it('lets go at the first small scroll up, even before its scroll event', () => {
    const { log, set } = render({ messages: TALK });
    set('messages', [...TALK, { id: '3', role: 'assistant', text: 'A', status: 'streaming' }]);
    log.scrollTop = 690;
    set('messages', [...TALK, { id: '3', role: 'assistant', text: 'A b', status: 'streaming' }]);
    expect(log.scrollTop).toBe(690);
  });

  it('brings your own new message into view even when scrolled up', () => {
    const { log, set, scrollTo } = render({ messages: TALK });
    scrollTo(100);
    set('messages', [...TALK, { id: '3', role: 'user', text: 'And now?' }]);
    expect(log.scrollTop).toBe(1000);
  });

  it('brings your message into view when an empty reply is added with it', () => {
    const { log, set, scrollTo } = render({ messages: TALK });
    scrollTo(100);
    set('messages', [...TALK, { id: '3', role: 'user', text: 'And now?' }, { id: '4', role: 'assistant', text: '', status: 'streaming' }]);
    expect(log.scrollTop).toBe(1000);
  });

  it('opens at the latest message when loading ends after the messages arrive', () => {
    const { log, set } = render({ messages: [], loading: true });
    set('messages', TALK);
    log.scrollTop = 0;
    log.dispatchEvent(new Event('scroll'));
    // The placeholders were shorter than the list, so the end was in view.
    Object.defineProperty(log, 'scrollHeight', { value: 300, configurable: true });
    log.dispatchEvent(new Event('scroll'));
    Object.defineProperty(log, 'scrollHeight', { value: 1000, configurable: true });
    set('loading', false);
    expect(log.scrollTop).toBe(1000);
  });

  it('is marked busy while a reply is on its way', () => {
    const { el, log, set } = render({ messages: TALK });
    expect(log.getAttribute('aria-busy')).toBe('false');
    set('pending', true);
    expect(log.getAttribute('aria-busy')).toBe('true');
    expect(el.textContent).toContain('Writing a reply');
  });

  it('offers a failed reply again', () => {
    const failed: ListMessage = { id: '3', role: 'assistant', text: '', status: 'error', error: 'Too many requests.' };
    const { fixture, el } = render({ messages: [...TALK, failed] });
    const retry = vi.fn();
    fixture.componentInstance.retry.subscribe(retry);
    expect(el.textContent).toContain('Too many requests.');
    el.querySelector<HTMLButtonElement>('li button')!.click();
    expect(retry).toHaveBeenCalledWith(failed);
  });

  it('keeps the reasoning closed and links the sources', () => {
    const { el } = render({
      messages: [
        {
          id: '1',
          role: 'assistant',
          text: 'Growth.',
          reasoning: { text: 'Compared the plans.', seconds: 1 },
          sources: [{ title: 'Plans report', url: 'https://reports.example/plans' }, { title: 'plans.csv' }],
        },
      ],
    });
    expect(el.querySelector('details')!.open).toBe(false);
    expect(el.querySelector('summary')!.textContent).toContain('Thought for 1 second');
    expect(el.querySelector('a')!.href).toBe('https://reports.example/plans');
    expect(el.querySelector('[aria-label=Sources]')!.textContent).toContain('plans.csv');
  });

  it('explains what to do before the first message', () => {
    expect(render({ messages: [] }).el.textContent).toContain('Ask a question to start');
  });

  it('accepts a template for the message body', () => {
    @Component({
      imports: [ArcMessageList],
      template: `<arc-message-list [messages]="talk()"><ng-template let-message><b>{{ message.text }}</b></ng-template></arc-message-list>`,
    })
    class Host {
      readonly talk = signal(TALK);
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('b').textContent).toBe('Hello');
  });

  it('mirrors the reasoning chevron in right-to-left when closed', () => {
    const fixture = TestBed.createComponent(ArcMessageList);
    fixture.componentRef.setInput('messages', [
      { id: '1', role: 'assistant', text: 'Done', reasoning: { text: 'Checked', seconds: 2 } },
    ]);
    fixture.detectChanges();
    const chevron = fixture.nativeElement.querySelector('details summary ng-icon') as HTMLElement;
    expect(chevron.classList.contains('rtl:rotate-180')).toBe(true);
    expect(chevron.classList.contains('group-open:rtl:rotate-90')).toBe(true);
  });
});
