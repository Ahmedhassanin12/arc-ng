import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ArcPromptInput, type PromptSubmission } from './prompt-input';

const MODELS = [
  { id: 'fast', name: 'Fast' },
  { id: 'deep', name: 'Thorough' },
];

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcPromptInput);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const field = el.querySelector('textarea')!;
  const sent: PromptSubmission[] = [];
  fixture.componentInstance.send.subscribe((prompt) => sent.push(prompt));
  return {
    fixture,
    el,
    field,
    sent,
    button: (name: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`),
    type(text: string) {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    },
    enter(options: KeyboardEventInit = {}) {
      const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...options });
      field.dispatchEvent(event);
      fixture.detectChanges();
      return event;
    },
    drop(...files: File[]) {
      const event = new Event('drop', { cancelable: true });
      Object.assign(event, { dataTransfer: { files } });
      el.querySelector('form')!.dispatchEvent(event);
      fixture.detectChanges();
    },
  };
}

describe('ArcPromptInput', () => {
  it('sends the trimmed text with Enter and clears the field', () => {
    const { field, sent, type, enter } = render({ models: MODELS });
    type('  Why did churn go up?  ');
    enter();
    expect(sent).toEqual([{ text: 'Why did churn go up?', attachments: [], modelId: 'fast', toolIds: [] }]);
    expect(field.value).toBe('');
  });

  it('keeps Shift+Enter and word confirmation for writing', () => {
    const { sent, type, enter } = render();
    type('Hello');
    expect(enter({ shiftKey: true }).defaultPrevented).toBe(false);
    enter({ isComposing: true });
    expect(sent).toEqual([]);
  });

  it('does not send nothing', () => {
    const { sent, type, enter, button } = render();
    type('   ');
    enter();
    expect(sent).toEqual([]);
    expect(button('Send')!.disabled).toBe(true);
  });

  it('turns the same button into stop while a reply is written, and keeps the draft', () => {
    const { fixture, field, sent, type, enter, button } = render();
    const stopped = vi.fn();
    fixture.componentInstance.stop.subscribe(stopped);
    const send = button('Send');
    type('Next question');
    fixture.componentRef.setInput('status', 'streaming');
    fixture.detectChanges();
    expect(button('Stop the reply')).toBe(send);
    enter();
    send!.click();
    expect(stopped).toHaveBeenCalledOnce();
    expect(sent).toEqual([]);
    expect(field.value).toBe('Next question');
  });

  it('attaches dropped files, sends them and lets them be removed', () => {
    const { el, sent, drop, enter, button, fixture } = render();
    drop(new File(['a'], 'a.csv'), new File(['b'], 'b.csv'));
    button('Remove a.csv')!.click();
    fixture.detectChanges();
    enter();
    expect(sent[0].attachments.map((file) => file.name)).toEqual(['b.csv']);
    expect(el.querySelectorAll('li').length).toBe(0);
  });

  it('sends the tools that are on, and keeps them for the next prompt', () => {
    const tools = [{ id: 'web', label: 'Search the web', icon: '<svg></svg>' }];
    const { fixture, el, sent, type, enter } = render({ tools });
    const tool = el.querySelector<HTMLButtonElement>('[aria-pressed]')!;
    tool.click();
    fixture.detectChanges();
    type('Latest rates');
    enter();
    expect(sent[0].toolIds).toEqual(['web']);
    expect(tool.getAttribute('aria-pressed')).toBe('true');
    tool.click();
    fixture.detectChanges();
    expect(tool.getAttribute('aria-pressed')).toBe('false');
  });

  it('explains why a file was refused', () => {
    const { el, drop } = render({ accept: '.csv,image/*', maxSizeMb: 1, maxFiles: 1 });
    drop(new File(['x'], 'setup.exe'));
    expect(el.textContent).toContain('"setup.exe" cannot be attached');
    const big = new File(['x'], 'big.csv');
    Object.defineProperty(big, 'size', { value: 2_000_000 });
    drop(big);
    expect(el.textContent).toContain('over 1 MB');
    drop(new File(['x'], 'photo.png', { type: 'image/png' }), new File(['x'], 'b.csv'));
    expect(el.textContent).toContain('1 file at most');
    expect(el.querySelectorAll('li').length).toBe(1);
  });

  it('fills the composer from suggestion chips and shows context usage meter', () => {
    const { el, field, fixture } = render({
      suggestions: ['Summarize revenue', 'Compare churn'],
      contextUsage: { used: 8200, limit: 10000 },
    });
    expect(el.textContent).toContain('82%');
    const chip = [...el.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === 'Summarize revenue')!;
    chip.click();
    fixture.detectChanges();
    expect(field.value).toBe('Summarize revenue');
    // Hidden, but still there, so the field stays in its place.
    expect(el.querySelector('[aria-label="Prompt suggestions"]')?.classList).toContain('invisible');
  });

  it('shows an empty context as a meter at 0%', () => {
    const { el } = render({ contextUsage: { used: 0, limit: 10000 } });
    const meter = el.querySelector('[role="meter"]');
    expect(meter?.getAttribute('aria-valuenow')).toBe('0');
    expect(meter?.getAttribute('aria-label')).toBe('Context usage');
  });

  it('shows a picture that the browser cannot open as a plain file', () => {
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:heic');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    try {
      const { el, drop, button, fixture } = render();
      drop(new File(['img'], 'phone.heic', { type: 'image/heic' }));
      el.querySelector('img')!.dispatchEvent(new Event('error'));
      fixture.detectChanges();
      expect(el.querySelector('img')).toBeNull();
      expect(el.querySelector('ul')!.textContent).toContain('phone.heic');
      expect(button('Remove phone.heic')).toBeTruthy();
      expect(revokeUrl).toHaveBeenCalledWith('blob:heic');
    } finally {
      createUrl.mockRestore();
      revokeUrl.mockRestore();
    }
  });

  it('renders image previews in a single horizontal scrolling strip and revokes URLs on remove', () => {
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-preview-1');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    try {
      const { el, drop, button, fixture } = render();
      drop(new File(['img'], 'photo.png', { type: 'image/png' }), new File(['doc'], 'notes.pdf', { type: 'application/pdf' }));
      const list = el.querySelector('ul')!;
      expect(list.classList).toContain('flex-nowrap');
      expect(list.classList).toContain('overflow-x-auto');
      const img = el.querySelector('img');
      expect(img?.getAttribute('alt')).toBe('photo.png');
      expect(img?.getAttribute('src')).toBe('blob:mock-preview-1');
      expect(createUrl).toHaveBeenCalledOnce();
      button('Remove photo.png')!.click();
      fixture.detectChanges();
      expect(revokeUrl).toHaveBeenCalledWith('blob:mock-preview-1');
      expect(el.querySelector('img')).toBeNull();
    } finally {
      createUrl.mockRestore();
      revokeUrl.mockRestore();
    }
  });

  it('takes its words from labels', () => {
    const { el } = render({ suggestions: ['Hallo'], labels: { suggestions: 'Vorschläge', send: 'Senden' } });
    expect(el.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Vorschläge');
    expect(el.querySelector('[type="submit"]')?.getAttribute('aria-label')).toBe('Senden');
  });
});
