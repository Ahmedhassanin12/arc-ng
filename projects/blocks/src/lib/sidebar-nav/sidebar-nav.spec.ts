import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { ArcSidebarNav } from './sidebar-nav';

it('joins the edge of the app when flush, and is a card otherwise', async () => {
  const fixture = TestBed.createComponent(ArcSidebarNav);
  fixture.componentRef.setInput('groups', []);
  await fixture.whenStable();
  const panel: HTMLElement = fixture.nativeElement.querySelector('aside');
  expect(panel.classList).toContain('rounded-lg');

  fixture.componentRef.setInput('flush', true);
  await fixture.whenStable();
  expect(panel.classList).toContain('border-e');
  expect(panel.classList).not.toContain('rounded-lg');
  expect(panel.classList).toContain('w-64');
});
