import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BlockPreview } from './block-preview';
import { REGISTRY_BLOCK_SLUGS } from './generated/registry-catalog';

describe('BlockPreview', () => {
  it.each([...REGISTRY_BLOCK_SLUGS])('loads a live preview for %s', async (slug) => {
    const fixture = TestBed.createComponent(BlockPreview);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).not.toContain('No live preview');
    expect(text.trim().length).toBeGreaterThan(20);
  });

  it('says so when a block has no preview', async () => {
    const fixture = TestBed.createComponent(BlockPreview);
    fixture.componentRef.setInput('slug', 'unknown-block');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('No live preview for unknown-block yet.');
  });
});
