import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageListCompleteChatExample } from './blocks/message-list/complete-chat';

function open() {
  const fixture = TestBed.createComponent(MessageListCompleteChatExample);
  document.body.append(fixture.nativeElement);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const button = (name: string) => [...el.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') ?? b.textContent ?? '').includes(name));
  return {
    el,
    fixture,
    button,
    replies: () => el.querySelectorAll('[data-role=assistant]'),
    async click(name: string) {
      button(name)!.click();
      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
    },
    async ask(text: string) {
      const field = el.querySelector('textarea')!;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await this.click('Send');
    },
    async pass(ms: number) {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    },
  };
}

describe('the complete chat', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('waits, writes a formatted reply word by word, and shows its sources', async () => {
    const chat = open();
    await chat.ask('Which invoices are overdue?');
    expect(chat.el.textContent).toContain('Writing a reply');
    expect(chat.replies().length).toBe(0);
    await chat.pass(800);
    expect(chat.el.textContent).not.toContain('Writing a reply');
    expect(chat.replies()[0].textContent).toContain('Two');
    expect(chat.button('Stop the reply')).toBeDefined();
    await chat.pass(5000);
    const [answer] = chat.replies();
    expect(answer.querySelector('strong')!.textContent).toBe('Two invoices are overdue.');
    expect([...answer.querySelectorAll('[aria-label=Sources] li')].length).toBe(2);
    expect([...answer.querySelectorAll('code')].map((code) => code.textContent)).toEqual(['INV-2041', 'INV-2038']);
    expect(chat.button('Send')).toBeDefined();
  });

  it('stops at once and keeps what has arrived', async () => {
    const chat = open();
    await chat.ask('Hello');
    await chat.pass(900);
    await chat.click('Stop the reply');
    expect(chat.button('Send')).toBeDefined();
    const text = chat.replies()[0].textContent;
    await chat.pass(5000);
    expect(chat.replies()[0].textContent).toBe(text);
    expect(chat.el.textContent).not.toContain('Try again');
  });

  it('leaves no empty reply when it is stopped before the first word', async () => {
    const chat = open();
    await chat.ask('Hello');
    await chat.click('Stop the reply');
    await chat.pass(5000);
    expect(chat.replies().length).toBe(0);
    expect(chat.el.textContent).not.toContain('Writing a reply');
  });

  it('says that a reply failed, and trying again replaces it', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const chat = open();
    await chat.ask('Show me an error');
    await chat.pass(5000);
    expect(chat.replies()[0].textContent).toContain('The reply did not arrive.');
    await chat.click('Try again');
    expect(document.activeElement).toBe(chat.el.querySelector('textarea'));
    await chat.pass(5000);
    expect(chat.replies().length).toBe(1);
    expect(chat.el.textContent).not.toContain('did not arrive');
    expect(chat.el.textContent).toContain('INV-2038');
  });

  it('shows what looks like HTML as text', async () => {
    const chat = open();
    await chat.ask('<img src=x onerror=alert(1)>');
    await chat.pass(5000);
    expect(chat.el.querySelector('img')).toBeNull();
    expect(chat.el.querySelector('[data-role=user]')!.textContent).toContain('<img src=x');
  });
});
