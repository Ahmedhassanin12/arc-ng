import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ArcSparkline } from './sparkline';

function linePath(points: number[]): string | null {
  const fixture = TestBed.createComponent(ArcSparkline);
  fixture.componentRef.setInput('points', points);
  fixture.detectChanges();
  return fixture.nativeElement.querySelector('path[fill="none"]').getAttribute('d');
}

describe('ArcSparkline', () => {
  it('draws nothing for empty data instead of throwing', () => {
    expect(linePath([])).toBe('');
  });

  it('draws a flat line across the full width for a single point', () => {
    const path = linePath([5]);
    expect(path).toMatch(/^M0,/);
    expect(path).toMatch(/ 120,[\d.]+$/);
    expect(path).not.toContain('NaN');
  });
});
