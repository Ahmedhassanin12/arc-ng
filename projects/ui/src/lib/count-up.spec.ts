import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArcCountUp } from './count-up';

describe('ArcCountUp', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('exposes the final formatted value via .sr-only while hiding animated frames from assistive tech', () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => undefined);
    vi.spyOn(performance, 'now').mockReturnValue(0);

    const fixture = TestBed.createComponent(ArcCountUp);
    fixture.componentRef.setInput('value', 12000);
    fixture.componentRef.setInput('format', 'currency');
    fixture.componentRef.setInput('duration', 1000);
    fixture.detectChanges();
    // The first value never animates, so a page never opens on "$0".
    expect(fixture.nativeElement.querySelector('[aria-hidden="true"]').textContent).toBe('$12,000');

    // Angular may request frames of its own, so each step runs every pending callback.
    const runFrame = (time: number) => {
      for (const callback of rafCallbacks.splice(0)) callback(time);
      fixture.detectChanges();
    };
    rafCallbacks.length = 0;
    fixture.componentRef.setInput('value', 48210);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const srOnly = host.querySelector('.sr-only') as HTMLElement;
    const visual = host.querySelector('[aria-hidden="true"]') as HTMLElement;

    // Host no longer relies on aria-label on a generic element; .sr-only immediately holds final value
    expect(host.getAttribute('aria-label')).toBeNull();
    expect(srOnly.textContent?.trim()).toBe('$48,210');

    // Simulate intermediate animation frame (t = 0.5)
    runFrame(500);

    // Visual span shows intermediate value, while sr-only stays fixed at final value (never announces frames)
    expect(['$12,000', '$48,210']).not.toContain(visual.textContent?.trim());
    expect(srOnly.textContent?.trim()).toBe('$48,210');

    // Final frame completes visual tween
    runFrame(1000);
    expect(visual.textContent?.trim()).toBe('$48,210');
    expect(srOnly.textContent?.trim()).toBe('$48,210');
  });

  it('jumps immediately to final value when duration is 0 and formats percent/compact values', () => {
    const fixture = TestBed.createComponent(ArcCountUp);
    fixture.componentRef.setInput('value', 0.045);
    fixture.componentRef.setInput('format', 'percent');
    fixture.componentRef.setInput('duration', 0);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('4.5%');
    expect(fixture.nativeElement.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('4.5%');

    fixture.componentRef.setInput('value', 12500);
    fixture.componentRef.setInput('format', 'compact');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('12.5K');
  });

  it('uses fractionDigits for prices with cents', () => {
    const fixture = TestBed.createComponent(ArcCountUp);
    fixture.componentRef.setInput('value', 9.9);
    fixture.componentRef.setInput('format', 'currency');
    fixture.componentRef.setInput('duration', 0);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toBe('$10');

    fixture.componentRef.setInput('fractionDigits', 2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent).toBe('$9.90');
  });

  it('renders final value immediately under SSR (PLATFORM_ID = server) and cancels animation on destroy', () => {
    const cancelSpy = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(ArcCountUp);
    fixture.componentRef.setInput('value', 12930);
    fixture.componentRef.setInput('duration', 0);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('12,930');
    fixture.destroy();
    expect(cancelSpy).toHaveBeenCalled();
  });

  it('rolls only changed digits vertically in roll mode without animating the initial value', () => {
    const fixture = TestBed.createComponent(ArcCountUp);
    fixture.componentRef.setInput('value', 1200);
    fixture.componentRef.setInput('mode', 'roll');
    fixture.componentRef.setInput('duration', 240);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.sr-only')?.textContent?.trim()).toBe('1,200');
    expect(host.querySelector('[style*="arc-digit-"]')).toBeNull();

    fixture.componentRef.setInput('value', 1245);
    fixture.detectChanges();
    expect(host.querySelector('.sr-only')?.textContent?.trim()).toBe('1,245');
    expect(host.querySelectorAll('[style*="arc-digit-up"]').length).toBe(2);

    fixture.componentRef.setInput('value', 1240);
    fixture.detectChanges();
    expect(host.querySelector('.sr-only')?.textContent?.trim()).toBe('1,240');
    expect(host.querySelectorAll('[style*="arc-digit-down"]').length).toBe(1);
  });
});
