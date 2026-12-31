import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HlmAccordionImports } from '@arc-ng/ui/accordion';
import { HlmBreadcrumbImports } from '@arc-ng/ui/breadcrumb';
import { afterEach, describe, expect, it } from 'vitest';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAccordionImports],
  template: `
    <hlm-accordion [type]="type()">
      <hlm-accordion-item [(opened)]="first">
        <hlm-accordion-trigger [level]="4">First</hlm-accordion-trigger>
        <hlm-accordion-content><button type="button" id="inside">Inside</button></hlm-accordion-content>
      </hlm-accordion-item>
      <hlm-accordion-item [(opened)]="second">
        <hlm-accordion-trigger>Second</hlm-accordion-trigger>
        <hlm-accordion-content>
          <ng-template hlmAccordionContentLazy><p id="lazy">Lazy</p></ng-template>
        </hlm-accordion-content>
      </hlm-accordion-item>
      <hlm-accordion-item disabled [opened]="true">
        <hlm-accordion-trigger>Third</hlm-accordion-trigger>
        <hlm-accordion-content>Locked</hlm-accordion-content>
      </hlm-accordion-item>
    </hlm-accordion>
  `,
})
class AccordionHost {
  readonly type = signal<'single' | 'multiple'>('multiple');
  readonly first = signal(true);
  readonly second = signal(false);
}

function render() {
  const fixture = TestBed.createComponent(AccordionHost);
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const triggers = el.querySelectorAll<HTMLButtonElement>('[data-slot=accordion-trigger]');
  const open = () => [...triggers].map((trigger) => trigger.getAttribute('aria-expanded')).join();
  const click = (i: number) => {
    triggers[i].click();
    fixture.detectChanges();
  };
  return { fixture, host: fixture.componentInstance, el, triggers, open, click };
}

describe('HlmAccordion', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    document.body.replaceChildren();
  });

  it('opens and closes, and tells the app', () => {
    const { host, open, click, fixture } = render();
    expect(open()).toBe('true,false,true');
    click(1);
    expect(open()).toBe('true,true,true');
    expect(host.second()).toBe(true);
    click(0);
    expect(host.first()).toBe(false);
    host.first.set(true);
    fixture.detectChanges();
    expect(open()).toBe('true,true,true');
  });

  it('keeps one open when single, also in the state of the app', () => {
    const { host, open, click, fixture } = render();
    host.type.set('single');
    fixture.detectChanges();
    click(1);
    expect(open()).toBe('false,true,false');
    expect(host.first()).toBe(false);
    host.first.set(true);
    fixture.detectChanges();
    expect(open()).toBe('true,false,false');
    expect(host.second()).toBe(false);
    click(0);
    expect(open()).toBe('false,false,false');
  });

  it('cannot open or close a disabled item', () => {
    const { open, click } = render();
    click(2);
    expect(open()).toBe('true,false,true');
  });

  it('names its content, keeps closed content out of reach and draws lazy content once needed', () => {
    const { el, triggers, click } = render();
    expect(triggers[0].closest('h3')?.getAttribute('aria-level')).toBe('4');
    const contents = el.querySelectorAll('hlm-accordion-content');
    expect(contents[1].hasAttribute('inert')).toBe(true);
    expect(contents[1].id).toBe(triggers[1].getAttribute('aria-controls'));
    expect(el.querySelector('#lazy')).toBeNull();
    click(1);
    expect(contents[1].hasAttribute('inert')).toBe(false);
    expect(el.querySelector('#lazy')).not.toBeNull();
  });

  it('moves between titles with the arrows, and leaves Enter to the buttons in the content', () => {
    const { el, triggers } = render();
    const press = (target: Element, key: string, keyCode: number) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      Object.defineProperty(event, 'keyCode', { value: keyCode });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    triggers[0].focus();
    press(triggers[0], 'ArrowDown', 40);
    expect(document.activeElement).toBe(triggers[1]);
    const inside = el.querySelector<HTMLElement>('#inside')!;
    inside.focus();
    expect(press(inside, 'Enter', 13)).toBe(false);
    press(inside, 'ArrowDown', 40);
    expect(document.activeElement).toBe(inside);
  });
});

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBreadcrumbImports],
  template: `
    <nav hlmBreadcrumb>
      <ol hlmBreadcrumbList>
        <li hlmBreadcrumbItem><a hlmBreadcrumbLink href="/">Home</a></li>
        <li hlmBreadcrumbSeparator></li>
        <li hlmBreadcrumbItem><button hlmBreadcrumbEllipsis></button></li>
        <li hlmBreadcrumbSeparator>/</li>
        <li hlmBreadcrumbItem><span hlmBreadcrumbPage>Billing</span></li>
      </ol>
    </nav>
  `,
})
class BreadcrumbHost {}

describe('HlmBreadcrumb', () => {
  it('is a named list of links that ends at the current page', () => {
    const fixture = TestBed.createComponent(BreadcrumbHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(el.querySelector('[aria-current=page]')?.textContent).toBe('Billing');
    const separators = el.querySelectorAll('[hlmBreadcrumbSeparator]');
    expect([...separators].every((separator) => separator.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(separators[0].querySelector('ng-icon')).not.toBeNull();
    expect(separators[1].textContent?.trim()).toBe('/');
    const more = el.querySelector('button')!;
    expect(more.type).toBe('button');
    expect(more.getAttribute('aria-label')).toBe('Show hidden pages');
  });
});
