import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcCompare } from './compare';

describe('ArcCompare', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('adjusts split position via keyboard and respects bounds', () => {
    const fixture = TestBed.createComponent(ArcCompare);
    fixture.componentRef.setInput('position', 50);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const slider = el.querySelector<HTMLButtonElement>('[role="slider"]')!;
    expect(slider.getAttribute('aria-valuenow')).toBe('50');

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(60);

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(58);

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(0);

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(100);
  });

  it('renders custom labels and hides labels when empty', () => {
    const fixture = TestBed.createComponent(ArcCompare);
    fixture.componentRef.setInput('beforeLabel', 'Light');
    fixture.componentRef.setInput('afterLabel', 'Dark');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Light');
    expect(el.textContent).toContain('Dark');

    fixture.componentRef.setInput('beforeLabel', '');
    fixture.componentRef.setInput('afterLabel', '');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Light');
    expect(el.textContent).not.toContain('Dark');
  });

  it('supports vertical orientation with aria-orientation, clip-path, and Up/Down arrows', () => {
    const fixture = TestBed.createComponent(ArcCompare);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.componentRef.setInput('position', 50);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const slider = el.querySelector<HTMLButtonElement>('[role="slider"]')!;
    const clipped = el.querySelector<HTMLElement>('[style*="--hidden"]')!;

    expect(slider.getAttribute('aria-orientation')).toBe('vertical');
    expect(clipped.style.getPropertyValue('--hidden')).toBe('50%');
    expect(clipped.className).toContain('inset(0_0_var(--hidden)_0)');

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(60);

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.position()).toBe(58);
  });

  const point = (type: string, x: number, pointerType = 'mouse') =>
    Object.assign(new MouseEvent(type, { clientX: x, clientY: 5, bubbles: true, cancelable: true }), { pointerId: 1, pointerType });

  it('waits for a finger to move or lift, and goes back when the page scrolls instead', () => {
    const fixture = TestBed.createComponent(ArcCompare);
    fixture.detectChanges();
    const stage = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('div')!;
    stage.getBoundingClientRect = () => ({ left: 0, right: 100, top: 0, bottom: 50, width: 100, height: 50 }) as DOMRect;
    const { position } = fixture.componentInstance;

    stage.dispatchEvent(point('pointerdown', 20, 'touch'));
    expect(position()).toBe(50);
    stage.dispatchEvent(point('pointermove', 24, 'touch'));
    expect(position()).toBe(24);
    stage.dispatchEvent(point('pointercancel', 0, 'touch'));
    expect(position()).toBe(50);

    stage.dispatchEvent(point('pointerdown', 70, 'touch'));
    stage.dispatchEvent(point('pointerup', 70, 'touch'));
    expect(position()).toBe(70);

    stage.dispatchEvent(point('pointerdown', 10));
    expect(position()).toBe(10);
  });

  it('lets the page scroll over the picture', () => {
    const fixture = TestBed.createComponent(ArcCompare);
    fixture.detectChanges();
    const stage = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('div')!;
    expect(stage.classList).toContain('touch-pan-y');
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();
    expect(stage.className).not.toContain('touch-');
  });
});
