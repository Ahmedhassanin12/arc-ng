import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { HlmCheckbox } from './helm/checkbox/src/index';

it('checkbox tone: the primary colour, a status colour, or your own class', () => {
  const fixture = TestBed.createComponent(HlmCheckbox);
  fixture.componentRef.setInput('checked', true);
  fixture.detectChanges();
  const classes = () => (fixture.nativeElement as HTMLElement).querySelector('button')!.className;
  expect(classes()).toContain('data-checked:bg-primary');

  fixture.componentRef.setInput('tone', 'danger');
  fixture.detectChanges();
  expect(classes()).toContain('data-checked:bg-danger');
  expect(classes()).not.toContain('data-checked:bg-primary');

  fixture.componentRef.setInput('class', 'data-checked:bg-foreground');
  fixture.detectChanges();
  expect(classes()).toContain('data-checked:bg-foreground');
  expect(classes()).not.toContain('data-checked:bg-danger');
});
