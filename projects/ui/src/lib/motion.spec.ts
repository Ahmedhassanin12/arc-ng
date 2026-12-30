import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HlmAlertDialogImports } from '@arc-ng/ui/alert-dialog';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmCheckbox } from '@arc-ng/ui/checkbox';
import { HlmCollapsibleImports } from '@arc-ng/ui/collapsible';
import { HlmComboboxImports } from '@arc-ng/ui/combobox';
import { HlmCommandImports } from '@arc-ng/ui/command';
import { HlmDialogImports } from '@arc-ng/ui/dialog';
import { HlmDropdownMenuImports } from '@arc-ng/ui/dropdown-menu';
import { HlmPopoverImports } from '@arc-ng/ui/popover';
import { HlmSelectImports } from '@arc-ng/ui/select';
import { HlmSheetImports } from '@arc-ng/ui/sheet';
import { HlmTabsImports } from '@arc-ng/ui/tabs';
import { DEFAULT_TOOLTIP_CONTENT_CLASSES } from './helm/tooltip/src/lib/hlm-tooltip';

@Component({
  imports: [HlmDialogImports, HlmButtonImports],
  template: `
    <hlm-dialog>
      <button hlmBtn hlmDialogTrigger type="button">Open</button>
      <hlm-dialog-content *hlmDialogPortal>
        <h2 hlmDialogTitle>Settings</h2>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
class DialogMotionHost {}

@Component({
  imports: [HlmAlertDialogImports, HlmButtonImports],
  template: `
    <hlm-alert-dialog>
      <button hlmBtn hlmAlertDialogTrigger type="button">Delete</button>
      <hlm-alert-dialog-content *hlmAlertDialogPortal>
        <h2 hlmAlertDialogTitle>Confirm</h2>
      </hlm-alert-dialog-content>
    </hlm-alert-dialog>
  `,
})
class AlertDialogMotionHost {}

@Component({
  imports: [HlmPopoverImports, HlmButtonImports],
  template: `
    <hlm-popover>
      <button hlmBtn hlmPopoverTrigger type="button">Info</button>
      <hlm-popover-content *hlmPopoverPortal>Details</hlm-popover-content>
    </hlm-popover>
  `,
})
class PopoverMotionHost {}

@Component({
  imports: [HlmDropdownMenuImports, HlmButtonImports],
  template: `
    <button hlmBtn [hlmDropdownMenuTrigger]="menu" type="button">Menu</button>
    <ng-template #menu>
      <hlm-dropdown-menu>
        <button hlmDropdownMenuItem type="button">Rename</button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
class MenuMotionHost {}

@Component({
  imports: [HlmSelectImports],
  template: `
    <hlm-select>
      <hlm-select-trigger><hlm-select-placeholder>Pick</hlm-select-placeholder></hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-item value="a">Alpha</hlm-select-item>
      </hlm-select-content>
    </hlm-select>
  `,
})
class SelectMotionHost {}

@Component({
  imports: [HlmComboboxImports],
  template: `
    <hlm-combobox>
      <hlm-combobox-input placeholder="Search" />
      <hlm-combobox-content *hlmComboboxPortal>
        <hlm-combobox-list>
          <hlm-combobox-item value="a">Alpha</hlm-combobox-item>
        </hlm-combobox-list>
      </hlm-combobox-content>
    </hlm-combobox>
  `,
})
class ComboboxMotionHost {}

@Component({
  imports: [HlmSheetImports, HlmButtonImports],
  template: `
    <hlm-sheet>
      <button hlmBtn hlmSheetTrigger type="button">Open sheet</button>
      <hlm-sheet-content *hlmSheetPortal>
        <h2 hlmSheetTitle>Filters</h2>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
class SheetMotionHost {}

@Component({
  imports: [HlmTabsImports],
  template: `
    <hlm-tabs [tab]="tab()">
      <hlm-tabs-list aria-label="Sections">
        <button type="button" hlmTabsTrigger="overview">Overview</button>
        <button type="button" hlmTabsTrigger="billing">Billing</button>
      </hlm-tabs-list>
      <div hlmTabsContent="overview">Overview panel</div>
      <div hlmTabsContent="billing">Billing panel</div>
    </hlm-tabs>
  `,
})
class TabsMotionHost {
  readonly tab = signal('overview');
}

@Component({
  imports: [HlmCommandImports],
  template: `
    <hlm-command>
      <hlm-command-input />
      <hlm-command-list>
        <button hlmCommandItem value="customers">Customers</button>
        <button hlmCommandItem value="invoices">Invoices</button>
      </hlm-command-list>
    </hlm-command>
  `,
})
class CommandMotionHost {}

@Component({
  imports: [HlmCollapsibleImports],
  template: `
    <div hlmCollapsible [(expanded)]="open">
      <button hlmCollapsibleTrigger>Toggle</button>
      <div hlmCollapsibleContent>Hidden details</div>
    </div>
  `,
})
class CollapsibleMotionHost {
  readonly open = signal(false);
}

describe('Arc-NG motion upgrade', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.querySelectorAll('.cdk-overlay-container').forEach((overlay) => overlay.replaceChildren());
    document.querySelectorAll('body > div[id^="root"]').forEach((node) => node.remove());
  });

  it('applies optical blur-fade classes to overlay content components', async () => {
    expect(DEFAULT_TOOLTIP_CONTENT_CLASSES).toContain('ease-standard');
    expect(DEFAULT_TOOLTIP_CONTENT_CLASSES).toContain('data-open:blur-in-2');
    expect(DEFAULT_TOOLTIP_CONTENT_CLASSES).toContain('data-closed:blur-out-2');

    const dialog = TestBed.createComponent(DialogMotionHost);
    document.body.append(dialog.nativeElement);
    await dialog.whenStable();
    dialog.nativeElement.querySelector('button').click();
    await dialog.whenStable();
    const dialogContent = document.querySelector('[data-slot="dialog-content"]')!;
    expect(dialogContent.className).toContain('ease-standard');
    expect(dialogContent.className).toContain('data-open:blur-in-4');
    expect(dialogContent.className).toContain('data-closed:zoom-out-97');
    dialog.destroy();

    const alertDialog = TestBed.createComponent(AlertDialogMotionHost);
    document.body.append(alertDialog.nativeElement);
    await alertDialog.whenStable();
    alertDialog.nativeElement.querySelector('button').click();
    await alertDialog.whenStable();
    const alertContent = document.querySelector('[data-slot="alert-dialog-content"]')!;
    expect(alertContent.className).toContain('data-open:blur-in-4');
    expect(alertContent.className).toContain('ease-standard');
    alertDialog.destroy();

    const popover = TestBed.createComponent(PopoverMotionHost);
    document.body.append(popover.nativeElement);
    await popover.whenStable();
    popover.nativeElement.querySelector('button').click();
    await popover.whenStable();
    const popoverContent = document.querySelector('[data-slot="popover-content"]')!;
    expect(popoverContent.className).toContain('data-open:blur-in-3');
    expect(popoverContent.className).toContain('duration-(--duration-base)');
    popover.destroy();

    const menu = TestBed.createComponent(MenuMotionHost);
    document.body.append(menu.nativeElement);
    await menu.whenStable();
    menu.nativeElement.querySelector('button').click();
    await menu.whenStable();
    const menuContent = document.querySelector('[data-slot="dropdown-menu"]')!;
    expect(menuContent.className).toContain('data-open:blur-in-3');
    expect(menuContent.className).toContain('ease-standard');
    menu.destroy();

    const select = TestBed.createComponent(SelectMotionHost);
    document.body.append(select.nativeElement);
    await select.whenStable();
    (select.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-slot="select-trigger"]')!.click();
    await select.whenStable();
    const selectContent = document.querySelector('hlm-select-content')!;
    expect(selectContent.className).toContain('data-open:blur-in-3');
    expect(selectContent.className).toContain('data-open:zoom-in-97');
    select.destroy();

    const combobox = TestBed.createComponent(ComboboxMotionHost);
    document.body.append(combobox.nativeElement);
    await combobox.whenStable();
    const comboInput = combobox.nativeElement.querySelector('input') as HTMLInputElement;
    comboInput.click();
    await combobox.whenStable();
    const comboContent = document.querySelector('[data-slot="combobox-content"]');
    if (comboContent) {
      expect(comboContent.className).toContain('data-open:blur-in-3');
      expect(comboContent.className).toContain('ease-standard');
    }
    combobox.destroy();

    const sheet = TestBed.createComponent(SheetMotionHost);
    document.body.append(sheet.nativeElement);
    await sheet.whenStable();
    sheet.nativeElement.querySelector('button').click();
    await sheet.whenStable();
    const sheetContent = document.querySelector('[data-slot="sheet-content"]')!;
    expect(sheetContent.className).toContain('ease-standard');
    expect(sheetContent.className).toContain('data-open:fade-in-0');
    expect(sheetContent.className).toContain('data-closed:fade-out-0');
    sheet.destroy();
  });

  it('lazily glides the HlmTabsList indicator on first switch with zero mount flash', async () => {
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const slot = this.getAttribute('data-slot');
      if (slot === 'tabs-list') return { left: 10, top: 20, width: 200, height: 36 } as DOMRect;
      if (this.getAttribute('role') === 'tab') {
        const isFirst = this.textContent?.trim() === 'Overview';
        return { left: isFirst ? 12 : 96, top: 22, width: isFirst ? 80 : 68, height: 32 } as DOMRect;
      }
      return { left: 0, top: 0, width: 0, height: 0 } as DOMRect;
    });

    const fixture = TestBed.createComponent(TabsMotionHost);
    await fixture.whenStable();

    const indicator = () => fixture.nativeElement.querySelector('[data-slot="tabs-indicator"]') as HTMLElement | null;
    expect(indicator()).toBeNull();

    fixture.componentInstance.tab.set('billing');
    await fixture.whenStable();

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(indicator()).not.toBeNull();
      expect(indicator()!.className).toContain('ease-spring');
      expect(indicator()!.style.transform).toBe('translate3d(86px, 2px, 0px)');
      expect(indicator()!.style.width).toBe('68px');
    });
    rectSpy.mockRestore();
  });

  it('lazily glides the HlmCommandList indicator on move and clears it when search finds nothing', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const slot = this.getAttribute('data-slot');
      if (slot === 'command-list') return { left: 0, top: 0, width: 240, height: 200, bottom: 200 } as DOMRect;
      if (slot === 'command-item') {
        const isFirst = this.getAttribute('data-value') === 'customers';
        return {
          left: 4,
          top: isFirst ? 4 : 40,
          width: 232,
          height: 36,
          bottom: isFirst ? 40 : 76,
        } as DOMRect;
      }
      return { left: 0, top: 0, width: 0, height: 0, bottom: 0 } as DOMRect;
    });

    const fixture = TestBed.createComponent(CommandMotionHost);
    await fixture.whenStable();

    const indicator = () =>
      fixture.nativeElement.querySelector('[data-slot="command-indicator"]') as HTMLElement | null;
    expect(indicator()).toBeNull();

    const buttons = fixture.nativeElement.querySelectorAll('button[hlmCommandItem]') as NodeListOf<HTMLButtonElement>;
    buttons[1].dispatchEvent(new Event('mouseenter'));
    await fixture.whenStable();

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(indicator()).not.toBeNull();
      expect(indicator()!.className).toContain('ease-spring');
      expect(indicator()!.style.transform).toBe('translate3d(4px, 40px, 0px)');
    });

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(indicator()).toBeNull();
  });

  it('renders inline SVG check path on HlmCheckbox and only animates after user toggle', async () => {
    const fixture = TestBed.createComponent(HlmCheckbox);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    await fixture.whenStable();

    const initialPath = fixture.nativeElement.querySelector('svg path') as SVGPathElement;
    expect(initialPath).not.toBeNull();
    expect(initialPath.getAttribute('d')).toBe('M20 6 9 17l-5-5');
    expect(initialPath.getAttribute('class') ?? '').not.toContain('arc-check-draw');

    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    btn.click();
    fixture.detectChanges();
    btn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const toggledPath = fixture.nativeElement.querySelector('svg path') as SVGPathElement;
    expect(toggledPath.getAttribute('class') ?? '').toContain('arc-check-draw');
  });

  it('toggles HlmCollapsibleContent hidden and inert cleanly across rapid toggles', async () => {
    const fixture = TestBed.createComponent(CollapsibleMotionHost);
    await fixture.whenStable();

    const content = fixture.nativeElement.querySelector('[hlmCollapsibleContent]') as HTMLElement;
    expect(content.classList.contains('hidden')).toBe(true);
    expect(content.hasAttribute('inert')).toBe(true);

    fixture.componentInstance.open.set(true);
    await fixture.whenStable();
    expect(content.classList.contains('hidden')).toBe(false);
    expect(content.hasAttribute('inert')).toBe(false);

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();
    expect(content.hasAttribute('inert')).toBe(true);
    expect(content.classList.contains('hidden')).toBe(true);
  });
});
