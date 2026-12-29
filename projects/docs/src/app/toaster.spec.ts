import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { HlmToaster, toastPosition } from '@arc-ng/ui/sonner';
import { toast } from '@spartan-ng/brain/sonner';

describe('toaster', () => {
  const root = document.documentElement;

  afterEach(() => {
    root.classList.remove('dark');
    toast.dismiss();
  });

  async function render(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<HlmToaster>> {
    const fixture = TestBed.createComponent(HlmToaster);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    // The page is drawn first: Sonner empties its list when a toaster starts.
    await settle(fixture);
    toast('Saved');
    await settle(fixture);
    return fixture;
  }

  async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const list = (fixture: ComponentFixture<unknown>) =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-sonner-toaster]')!;

  it('follows the theme of the page', async () => {
    root.classList.add('dark');
    const fixture = await render();
    expect(list(fixture).dataset['theme']).toBe('dark');

    root.classList.remove('dark');
    await settle(fixture);
    expect(list(fixture).dataset['theme']).toBe('light');
  });

  it('keeps a theme that was asked for', async () => {
    root.classList.add('dark');
    const fixture = await render({ theme: 'light' });
    expect(list(fixture).dataset['theme']).toBe('light');
  });

  it('keeps the token colours beside your own style', async () => {
    const fixture = await render({ style: { '--width': '400px' } });
    expect(list(fixture).style.getPropertyValue('--width')).toBe('400px');
    expect(list(fixture).style.getPropertyValue('--normal-bg')).toBe('var(--popover)');
  });

  it('gives a focused toast an outline', async () => {
    const fixture = await render();
    const item = (fixture.nativeElement as HTMLElement).querySelector('[data-sonner-toast]')!;
    expect(item.className).toContain('focus-visible:outline-ring!');
  });

  it('draws one stack however many toasters the page has', async () => {
    const first = await render();
    const second = await render();
    await settle(first);
    expect(first.nativeElement.querySelectorAll('[data-sonner-toaster]').length).toBe(1);
    expect(second.nativeElement.querySelector('[data-sonner-toaster]')).toBeNull();

    first.destroy();
    await settle(second);
    toast('Saved again');
    await settle(second);
    expect(second.nativeElement.querySelector('[data-sonner-toaster]')).not.toBeNull();
  });

  it('places a toast in the middle row', async () => {
    const fixture = await render({ position: 'middle-left' });
    expect(list(fixture).dataset['yPosition']).toBe('middle');
    expect(list(fixture).dataset['xPosition']).toBe('left');

    toast('Here', { position: toastPosition('middle-center') });
    await settle(fixture);
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-sonner-toaster][data-y-position="middle"][data-x-position="center"]')).not.toBeNull();
  });
});
