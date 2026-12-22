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
});
