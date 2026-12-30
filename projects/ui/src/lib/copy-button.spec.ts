import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArcCopyButton } from './copy-button';

describe('ArcCopyButton', () => {
  const originalClipboard = navigator.clipboard;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: originalClipboard,
    });
    TestBed.resetTestingModule();
  });

  it('copies text via navigator.clipboard.writeText, emits copied, announces status, and resets', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'npx arc-ng init');
    fixture.componentRef.setInput('resetAfterMs', 1200);
    fixture.detectChanges();

    const emitted: string[] = [];
    fixture.componentInstance.copied.subscribe((v) => emitted.push(v));

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.type).toBe('button');
    expect(button.getAttribute('data-copy-status')).toBe('idle');

    button.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith('npx arc-ng init');
    expect(emitted).toEqual(['npx arc-ng init']);
    expect(button.getAttribute('data-copy-status')).toBe('copied');
    expect(button.textContent).toContain('Copied');

    const live = fixture.nativeElement.querySelector('[aria-live="polite"]') as HTMLElement;
    expect(live.textContent?.trim()).toContain('Copied to clipboard');

    vi.advanceTimersByTime(1200);
    fixture.detectChanges();
    expect(button.getAttribute('data-copy-status')).toBe('idle');
    expect(button.textContent).toContain('Copy');
  });

  it('handles missing Clipboard API cleanly by emitting copyError and announcing error', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'secret-token');
    fixture.detectChanges();

    const errors: Error[] = [];
    fixture.componentInstance.copyError.subscribe((err) => errors.push(err));

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(errors.length).toBe(1);
    expect(errors[0].message).toContain('Clipboard API is unavailable');
    expect(button.getAttribute('data-copy-status')).toBe('error');
    expect(button.textContent).toContain('Copy failed');

    const live = fixture.nativeElement.querySelector('[aria-live="polite"]') as HTMLElement;
    expect(live.textContent?.trim()).toContain('Copy failed');
  });

  it('handles rejected clipboard promises cleanly without throwing', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'abc');
    fixture.detectChanges();

    const errors: Error[] = [];
    fixture.componentInstance.copyError.subscribe((err) => errors.push(err));

    await fixture.componentInstance.copy();
    fixture.detectChanges();

    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe('Permission denied');
    expect(fixture.componentInstance.status()).toBe('error');
  });

  it('does nothing when disabled', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'abc');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    await fixture.componentInstance.copy();
    expect(writeText).not.toHaveBeenCalled();
  });

  it('cleans up pending reset timer on destroy via DestroyRef', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const clearSpy = vi.spyOn(globalThis, 'clearTimeout');
    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'cleanup-check');
    fixture.detectChanges();

    await fixture.componentInstance.copy();
    fixture.destroy();

    expect(clearSpy).toHaveBeenCalled();
    clearSpy.mockRestore();
  });

  it('is SSR-safe when PLATFORM_ID is server (no browser globals accessed)', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'ssr-value');
    fixture.componentRef.setInput('size', 'icon');
    fixture.componentRef.setInput('ariaLabel', 'Copy install command');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Copy install command');

    await fixture.componentInstance.copy();
    expect(fixture.componentInstance.status()).toBe('idle');
  });

  it('handles repeated clicks by extending the reset timer without contradicting status or announcements', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'npx arc-ng list');
    fixture.componentRef.setInput('resetAfterMs', 1000);
    fixture.detectChanges();

    const emitted: string[] = [];
    fixture.componentInstance.copied.subscribe((v) => emitted.push(v));

    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('copied');

    // Click again halfway through the reset window
    vi.advanceTimersByTime(600);
    await fixture.componentInstance.copy();
    fixture.detectChanges();

    // At t = 1100ms (past first timer, before second timer), status must still be 'copied'
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('copied');
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent?.trim()).toContain('Copied');
    expect(emitted).toEqual(['npx arc-ng list', 'npx arc-ng list']);

    // At t = 1600ms (after second timer completes), resets cleanly to idle
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('idle');
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent?.trim()).toBe('');
  });

  it('handles a new copy attempt after a previous success when value changes', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'first-value');
    fixture.componentRef.setInput('resetAfterMs', 500);
    fixture.detectChanges();

    const emitted: string[] = [];
    fixture.componentInstance.copied.subscribe((v) => emitted.push(v));

    await fixture.componentInstance.copy();
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('idle');

    fixture.componentRef.setInput('value', 'second-value');
    fixture.detectChanges();
    await fixture.componentInstance.copy();
    fixture.detectChanges();

    expect(emitted).toEqual(['first-value', 'second-value']);
    expect(fixture.componentInstance.status()).toBe('copied');
  });

  it('handles a failure after a previous success without stale timers or contradictory announcements', async () => {
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('Clipboard blocked'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'token-123');
    fixture.componentRef.setInput('resetAfterMs', 1000);
    fixture.detectChanges();

    const copied: string[] = [];
    const errors: Error[] = [];
    fixture.componentInstance.copied.subscribe((v) => copied.push(v));
    fixture.componentInstance.copyError.subscribe((e) => errors.push(e));

    // Attempt 1 succeeds
    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('copied');

    // Attempt 2 fails 700ms later
    vi.advanceTimersByTime(700);
    await fixture.componentInstance.copy();
    fixture.detectChanges();

    const live = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(fixture.componentInstance.status()).toBe('error');
    expect(live.textContent?.trim()).toContain('Copy failed');
    expect(copied).toEqual(['token-123']);
    expect(errors.map((e) => e.message)).toEqual(['Clipboard blocked']);

    // Old success timer (300ms remaining) must NOT prematurely clear the error state
    vi.advanceTimersByTime(400);
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('error');

    // Full error reset window clears back to idle
    vi.advanceTimersByTime(600);
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('idle');
    expect(live.textContent?.trim()).toBe('');
  });

  it('ignores stale out-of-order async rejections when a newer copy succeeds', async () => {
    let rejectFirst!: (err: Error) => void;
    const writeText = vi
      .fn()
      .mockImplementationOnce(() => new Promise<void>((_res, rej) => { rejectFirst = rej; }))
      .mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'race-test');
    fixture.detectChanges();

    const errors: Error[] = [];
    fixture.componentInstance.copyError.subscribe((e) => errors.push(e));

    const firstPromise = fixture.componentInstance.copy();
    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(fixture.componentInstance.status()).toBe('copied');

    // Late rejection from first attempt must not overwrite second attempt's success
    rejectFirst(new Error('Stale failure'));
    await firstPromise;
    fixture.detectChanges();

    expect(fixture.componentInstance.status()).toBe('copied');
    expect(errors.length).toBe(0);
  });

  it('does not stay on "Copied" when it is disabled during a second copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'x');
    fixture.detectChanges();

    await fixture.componentInstance.copy();
    expect(fixture.componentInstance.status()).toBe('copied');
    const second = fixture.componentInstance.copy();
    fixture.componentRef.setInput('disabled', true);
    await second;
    expect(fixture.componentInstance.status()).toBe('idle');
  });

  it('skips the icon pop animation on initial render and plays it after a copy attempt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const fixture = TestBed.createComponent(ArcCopyButton);
    fixture.componentRef.setInput('value', 'npx arc-ng init');
    fixture.detectChanges();

    const icon = () => fixture.nativeElement.querySelector('ng-icon') as HTMLElement;
    expect(icon().className).not.toContain('arc-pop');

    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(icon().className).toContain('arc-pop');
  });
});
