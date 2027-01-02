import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import blocks from '../../content/blocks.json';
import components from '../../content/components.json';
import { DemoKanbanBoard } from './demos/demo-kanban-board';
import { COLOR_GROUPS } from './generated/site/foundations';
import { loadExamples } from './generated/site/loaders';
import { CodeBlock } from './shared/code-block';
import { Foundations } from './pages/foundations';
import { DocsLayout } from './shell/docs-layout';
import { SiteSidebar } from './shell/site-sidebar';

describe('Examples', () => {
  // jsdom has no layout, and the command list scrolls to the active item.
  beforeEach(() => {
    Element.prototype.scrollIntoView ??= () => {};
    // Examples may link to pages of this website.
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it.each([...Object.keys(components), ...Object.keys(blocks)])('%s shows each case on its own, with its code', async (name) => {
    const examples = await loadExamples(name);
    expect(examples.length).toBeGreaterThan(2);
    expect(new Set(examples.map((example) => example.id)).size).toBe(examples.length);
    const fields = new Set<string>();
    for (const example of examples) {
      const fixture = TestBed.createComponent(example.component);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.childElementCount, example.id).toBeGreaterThan(0);
      expect(example.code).toContain('@Component');
      expect(example.code).not.toMatch(/app-demo-|\bDemo[A-Z]|@arc-ng\/blocks/);
      // All examples share one page, so labels must not point at a field of another case.
      for (const field of el.querySelectorAll('[id]:not([id^=hlm]):not([id^=brn]):not([id^=cdk])')) {
        expect(fields.has(field.id), field.id).toBe(false);
        fields.add(field.id);
      }
    }
  });
});

describe('Design system page', () => {
  it('shows every token in both themes, and links to every section', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Foundations);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const rows = [...el.querySelectorAll('tbody tr')];
    const tokens = COLOR_GROUPS.flatMap((group) => group.tokens);
    expect(rows.length).toBe(tokens.length);
    tokens.forEach((token, i) => {
      for (const text of [`--${token.name}`, token.light, token.dark]) expect(rows[i].textContent).toContain(text);
    });
    const links = el.querySelectorAll<HTMLAnchorElement>('nav a');
    expect(links.length).toBe(el.querySelectorAll('section').length);
    for (const link of links) expect(el.querySelector(new URL(link.href).hash), link.href).not.toBeNull();
  });
});

describe('Docs sidebar', () => {
  it('filters the library, and brings everything back', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteSidebar);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const links = () => el.querySelectorAll('nav a').length;
    const all = links();
    const field = el.querySelector('input')!;
    const search = async (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    await search('dropdown');
    expect(links()).toBeLessThan(5);
    expect(el.textContent).toContain('Dropdown menu');
    await search('');
    expect(links()).toBe(all);
  });
});

describe('Hiding the docs sidebar', () => {
  it('saves the choice, and moves the focus to the button that undoes it', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DocsLayout);
    const el = fixture.nativeElement as HTMLElement;
    document.body.append(el);
    await fixture.whenStable();
    const button = (name: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${name} sidebar"]`)!;
    button('Hide').click();
    expect(document.documentElement.dataset['docsSidebar']).toBe('hidden');
    expect(localStorage.getItem('arc-ng-docs-sidebar')).toBe('hidden');
    expect(document.activeElement).toBe(button('Show'));
    button('Show').click();
    expect(document.documentElement.dataset['docsSidebar']).toBeUndefined();
    expect(localStorage.getItem('arc-ng-docs-sidebar')).toBeNull();
    expect(document.activeElement).toBe(button('Hide'));
  });
});

describe('Library drawer on small screens', () => {
  async function open() {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const fixture = TestBed.createComponent(DocsLayout);
    await fixture.whenStable();
    const trigger = fixture.nativeElement.querySelector('button[brnSheetTrigger]') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    return { trigger, panel: () => document.querySelector<HTMLElement>('[role=dialog]') };
  }
  const closed = (panel: () => HTMLElement | null) => vi.waitFor(() => expect(panel()).toBeNull());

  it('opens the whole library with a name, and closes again', async () => {
    const { trigger, panel } = await open();
    const title = document.getElementById(panel()!.getAttribute('aria-labelledby')!);
    expect(title!.textContent).toBe('Library');
    expect(panel()!.querySelectorAll('nav a').length).toBeGreaterThan(50);
    expect(document.documentElement.style.overflow).toBe('hidden');
    panel()!.querySelector<HTMLButtonElement>('[aria-label="Close library"]')!.click();
    await closed(panel);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('closes after going to a page', async () => {
    const { panel } = await open();
    panel()!.querySelector<HTMLAnchorElement>('a[href="/components/button"]')!.click();
    await closed(panel);
    expect(TestBed.inject(Router).url).toBe('/components/button');
  });
});

describe('CodeBlock', () => {
  it('numbers the lines, but leaves the numbers out of the code', () => {
    const fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', 'const a = 1;\nconst b = 2;');
    fixture.componentRef.setInput('language', 'ts');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('code')!.textContent).toBe('const a = 1;\nconst b = 2;');
    expect(el.querySelector('.code-keyword')!.textContent).toBe('const');
  });
});

describe('DemoKanbanBoard', () => {
  it('drops a card at the place it was let go, and says so', () => {
    const fixture = TestBed.createComponent(DemoKanbanBoard);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const board = fixture.componentInstance as unknown as { dropTask(event: unknown): void };
    const drop = (from: number, to: number, id: string, currentIndex: number) => {
      board.dropTask({ previousContainer: { data: from }, container: { data: to }, item: { data: id }, currentIndex });
      fixture.detectChanges();
    };
    const titles = (lane: number) =>
      Array.from(el.querySelectorAll('[data-lane]')[lane].querySelectorAll('article p')).map((p) => p.textContent);
    drop(0, 1, 't-2', 1);
    expect(titles(1)[1]).toBe('Shorten the welcome checklist');
    expect(el.querySelector('[aria-live]')!.textContent).toContain('In progress, position 2');
    drop(1, 1, 't-2', 0);
    expect(titles(1)[0]).toBe('Shorten the welcome checklist');
    expect(titles(0).length).toBe(2);
  });
});
