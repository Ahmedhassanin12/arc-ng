import type { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DemoReminderRun } from './demo-agent-steps';
import { DemoMessageList, DemoPromptInput } from './demo-ai-free';
import { DemoDataChat } from './demo-chat-panel';
import { DemoReply } from './demo-message-actions';
import { DemoAskScreen } from './demo-suggested-prompts';
import { DemoChatContext } from './demo-usage-meter';

function render<T>(component: Type<T>) {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return {
    el,
    click(name: string) {
      Array.from(el.querySelectorAll('button'))
        .find((b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').includes(name))!
        .click();
      fixture.detectChanges();
    },
    type(text: string) {
      const field = el.querySelector('textarea')!;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    },
    pass(ms: number) {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
    },
  };
}

describe('AI demos', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('chat panel writes the scripted reply, and stops on request', () => {
    const { el, click, type, pass } = render(DemoDataChat);
    expect(el.textContent).toContain('scripted');
    click('New chat');
    type('Why?');
    click('Send');
    pass(1000);
    expect(el.querySelectorAll('li').length).toBe(2);
    click('Stop');
    const text = el.querySelector('ol')!.textContent;
    pass(5000);
    expect(el.querySelector('ol')!.textContent).toBe(text);
    type('Again');
    click('Send');
    pass(10_000);
    expect(el.textContent).toContain('Do you want the same list for November?');
  });

  it('prompt input shows what was sent and finishes', () => {
    const { el, click, type, pass } = render(DemoPromptInput);
    type('Hello');
    click('Send');
    expect(el.querySelector('p[role=status]')!.textContent).toContain('Sent "Hello" with 1 file.');
    pass(4000);
    expect(el.textContent).toContain('Reply complete.');
  });

  it('message list answers the failed reply', () => {
    const { el, click, pass } = render(DemoMessageList);
    click('Try again');
    pass(10_000);
    expect(el.textContent).toContain('34 pay yearly');
    click('Start over');
    expect(el.textContent).toContain('took too long');
  });

  it('agent steps asks before sending', () => {
    const { el, click } = render(DemoReminderRun);
    const sent = () => Array.from(el.querySelectorAll('details')).at(-1)!;
    expect(sent().open).toBe(true);
    expect(sent().textContent).toContain('Your invoice is still open');
    click('Do not allow');
    expect(sent().open).toBe(true);
    expect(el.textContent).toContain('Skipped: not allowed');
    click('Ask again');
    click('Allow');
    expect(el.textContent).toContain('this demo sent nothing');
  });

  it('message actions pages, adds a draft and rates', () => {
    const { el, click } = render(DemoReply);
    click('Earlier draft');
    expect(el.textContent).toContain('1 of 2');
    click('Write another draft');
    expect(el.textContent).toContain('3 of 3');
    click('Good reply');
    expect(el.querySelector('[aria-pressed=true]')!.getAttribute('aria-label')).toBe('Good reply');
  });

  it('usage meter warns when it is almost full', () => {
    const { el, click } = render(DemoChatContext);
    expect(el.textContent).toContain('Enough room left');
    click('Add a file');
    expect(el.textContent).toContain('Almost full');
    click('Summarise the chat');
    expect(el.textContent).toContain('Enough room left');
  });

  it('suggested prompts fills the field', async () => {
    const { el, click } = render(DemoAskScreen);
    click('Write a summary');
    expect(el.querySelector('textarea')!.value).toContain('Monday meeting');
  });
});
