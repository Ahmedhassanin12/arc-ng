import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArcStepper, type StepperStep } from './stepper';

const STEPS: readonly StepperStep[] = [
  { id: 'account', title: 'Account', description: 'Basic details' },
  { id: 'workspace', title: 'Workspace', description: 'Team name' },
  { id: 'billing', title: 'Plan', optional: true },
];

describe('ArcStepper', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('marks the active step, updates on click, and respects linear mode', () => {
    const fixture = TestBed.createComponent(ArcStepper);
    fixture.componentRef.setInput('steps', STEPS);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('linear', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll<HTMLButtonElement>('button');

    expect(buttons[1].getAttribute('aria-current')).toBe('step');
    expect(buttons[2].disabled).toBe(true);
    expect(buttons[0].disabled).toBe(false);

    buttons[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe(0);

    fixture.componentRef.setInput('linear', false);
    fixture.detectChanges();
    buttons[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe(2);
    expect(el.textContent).toContain('(Optional)');
  });

  it('renders error status, explicit complete status, and metadata', () => {
    const fixture = TestBed.createComponent(ArcStepper);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('steps', [
      { id: 'build', title: 'Build', meta: '24s' },
      { id: 'migrate', title: 'Migrate database', meta: 'Failed', status: 'error' },
      { id: 'verify', title: 'Smoke check', meta: 'Done', status: 'complete' },
    ] satisfies readonly StepperStep[]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll<HTMLButtonElement>('button');

    expect(el.textContent).toContain('24s');
    expect(el.textContent).toContain('Failed');
    expect(buttons[1].textContent).toContain('Error:');
    expect(buttons[2].textContent).toContain('Completed:');
  });

  const locks = (el: HTMLElement) => [...el.querySelectorAll('button')].map((button) => button.disabled);

  it('keeps every reached step open in linear mode after going back', () => {
    const fixture = TestBed.createComponent(ArcStepper);
    fixture.componentRef.setInput('steps', STEPS);
    fixture.componentRef.setInput('linear', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(locks(el)).toEqual([false, true, true]);

    fixture.componentInstance.activeStep.set(2);
    fixture.detectChanges();
    el.querySelectorAll('button')[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe(0);
    expect(locks(el)).toEqual([false, false, false]);
    expect(el.querySelectorAll('button')[1].textContent).toContain('Completed:');

    // Starting again locks them.
    fixture.componentInstance.furthestStep.set(0);
    fixture.detectChanges();
    expect(locks(el)).toEqual([false, true, true]);
  });

  it('locks the steps after an error, also when they were reached before', () => {
    const fixture = TestBed.createComponent(ArcStepper);
    fixture.componentRef.setInput('steps', [STEPS[0], { ...STEPS[1], status: 'error' }, STEPS[2]]);
    fixture.componentRef.setInput('linear', true);
    fixture.componentRef.setInput('furthestStep', 2);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.detectChanges();
    expect(locks(fixture.nativeElement)).toEqual([false, false, true]);
  });

  it('takes its words from labels', () => {
    const fixture = TestBed.createComponent(ArcStepper);
    fixture.componentRef.setInput('steps', [STEPS[0], { ...STEPS[1], status: 'error' }, STEPS[2]]);
    fixture.componentRef.setInput('activeStep', 1);
    fixture.componentRef.setInput('labels', { completed: 'Fertig:', error: 'Fehler:', optional: '(freiwillig)' });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    for (const word of ['Fertig:', 'Fehler:', '(freiwillig)']) expect(text).toContain(word);
    expect(text).not.toMatch(/Completed|Error|Optional/);
  });
});
