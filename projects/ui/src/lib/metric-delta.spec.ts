import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcMetricDelta } from './metric-delta';

describe('ArcMetricDelta', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('formats positive delta as success with sr-only Up label', () => {
    const fixture = TestBed.createComponent(ArcMetricDelta);
    fixture.componentRef.setInput('value', 0.126);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('[data-slot="badge"]') as HTMLElement;
    expect(badge.getAttribute('data-direction')).toBe('up');
    expect(badge.className).toContain('bg-success-soft');
    expect(badge.className).toContain('text-success');
    expect(badge.textContent).toContain('12.6%');
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Up');
  });

  it('formats negative delta as danger by default and flips polarity when lowerIsBetter is true', () => {
    const fixture = TestBed.createComponent(ArcMetricDelta);
    fixture.componentRef.setInput('value', -0.06);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('[data-slot="badge"]') as HTMLElement;
    expect(badge.getAttribute('data-direction')).toBe('down');
    expect(badge.className).toContain('bg-danger-soft');
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('Down');

    fixture.componentRef.setInput('lowerIsBetter', true);
    fixture.detectChanges();

    expect(badge.className).toContain('bg-success-soft');
    expect(badge.className).toContain('text-success');
    expect(badge.textContent).toContain('6%');
  });

  it('renders neutral muted style and No change for zero', () => {
    const fixture = TestBed.createComponent(ArcMetricDelta);
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('[data-slot="badge"]') as HTMLElement;
    expect(badge.getAttribute('data-direction')).toBe('flat');
    expect(badge.className).toContain('bg-muted');
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    expect(fixture.nativeElement.querySelector('.sr-only')?.textContent?.trim()).toBe('No change');
  });

  it('renders cleanly on the server platform (SSR)', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(ArcMetricDelta);
    fixture.componentRef.setInput('value', 0.084);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('8.4%');
  });
});
