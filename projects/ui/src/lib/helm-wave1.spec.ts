import { ChangeDetectionStrategy, Component, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { HlmAvatarImports } from './helm/avatar/src/index';
import { HlmBadgeImports } from './helm/badge/src/index';
import { HlmButtonImports } from './helm/button/src/index';
import { HlmCardImports } from './helm/card/src/index';
import { HlmLabelImports } from './helm/label/src/index';
import { HlmSeparatorImports } from './helm/separator/src/index';
import { HlmSwitch, HlmSwitchImports } from './helm/switch/src/index';
import { HlmTextareaImports } from './helm/textarea/src/index';
import { hlm } from './helm/utils/src/index';

@Component({
  selector: 'test-wave1-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmButtonImports,
    HlmCardImports,
    HlmBadgeImports,
    HlmAvatarImports,
    HlmLabelImports,
    HlmTextareaImports,
    HlmSwitchImports,
    HlmSeparatorImports,
  ],
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle>Workspace Profile</h2>
        <p hlmCardDescription>Foundational Wave 1 primitives test host.</p>
      </div>
      <div hlmCardContent class="grid gap-4">
        <div class="flex items-center gap-2">
          <span hlmBadge>Default</span>
          <span hlmBadge variant="secondary">Secondary</span>
          <span hlmBadge variant="destructive">Alert</span>
        </div>

        <hlm-avatar-group>
          <hlm-avatar size="sm">
            <span hlmAvatarFallback>MP</span>
          </hlm-avatar>
          <hlm-avatar size="sm">
            <span hlmAvatarFallback>LC</span>
          </hlm-avatar>
          <hlm-avatar-group-count>+3</hlm-avatar-group-count>
        </hlm-avatar-group>

        <hlm-separator />
        <hlm-separator orientation="vertical" [decorative]="false" />

        <div class="grid gap-1.5">
          <label hlmLabel for="bio-field">Bio</label>
          <textarea
            hlmTextarea
            id="bio-field"
            [disabled]="textareaDisabled()"
            placeholder="Write a short bio"
          ></textarea>
        </div>

        <div class="flex items-center gap-2">
          <hlm-switch
            inputId="alerts-switch"
            [checked]="alertsEnabled()"
            [disabled]="switchDisabled()"
            aria-label="Enable security alerts"
            (checkedChange)="alertsEnabled.set($event)"
          />
          <label hlmLabel for="alerts-switch">Security alerts</label>
        </div>

        <div class="flex gap-2">
          <button hlmBtn type="button" (click)="clicks.set(clicks() + 1)">Save</button>
          <button hlmBtn type="button" variant="outline" [disabled]="true">Disabled</button>
        </div>
      </div>
    </section>
  `,
})
class Wave1TestHost {
  readonly alertsEnabled = signal(false);
  readonly switchDisabled = signal(false);
  readonly textareaDisabled = signal(false);
  readonly clicks = signal(0);
}

describe('Wave 1 Spartan Helm Primitives (behavior, accessibility, SSR)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders Card, Badge, AvatarGroup, Label, Textarea, Switch, Separator, and Button with expected slots and ARIA attributes', () => {
    const fixture = TestBed.createComponent(Wave1TestHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    // Card
    expect(el.querySelector('[data-slot="card"]')).not.toBeNull();
    expect(el.querySelector('[data-slot="card-title"]')?.textContent).toContain('Workspace Profile');

    // Badge variants
    const badges = el.querySelectorAll('[data-slot="badge"]');
    expect(badges.length).toBe(3);
    expect(badges[2].getAttribute('data-variant')).toBe('destructive');

    // AvatarGroup & count
    expect(el.querySelector('[data-slot="avatar-group"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-slot="avatar"]').length).toBe(2);
    expect(el.querySelector('[data-slot="avatar-group-count"]')?.textContent?.trim()).toBe('+3');

    // Label -> Textarea association & disabled state
    const label = el.querySelector('label[for="bio-field"]') as HTMLLabelElement;
    const textarea = el.querySelector('textarea#bio-field') as HTMLTextAreaElement;
    expect(label).not.toBeNull();
    expect(textarea).not.toBeNull();
    expect(textarea.disabled).toBe(false);

    fixture.componentInstance.textareaDisabled.set(true);
    fixture.detectChanges();
    expect(textarea.disabled).toBe(true);

    // Separators: default decorative vs non-decorative vertical
    const seps = el.querySelectorAll('[data-slot="separator"]');
    expect(seps.length).toBe(2);
    expect(seps[1].getAttribute('role')).toBe('separator');
    expect(seps[1].getAttribute('aria-orientation')).toBe('vertical');

    // Buttons: active click & disabled state
    const buttons = el.querySelectorAll('button[hlmBtn]');
    const saveBtn = buttons[0] as HTMLButtonElement;
    const disabledBtn = buttons[1] as HTMLButtonElement;
    saveBtn.click();
    expect(fixture.componentInstance.clicks()).toBe(1);
    expect(disabledBtn.disabled).toBe(true);
  });

  it('lets Arc-NG shadow tokens replace the default component shadow', () => {
    expect(hlm('shadow-xs', 'shadow-popover')).toBe('shadow-popover');
    expect(hlm('shadow-popover', 'shadow-dialog')).toBe('shadow-dialog');
  });

  it('toggles HlmSwitch via click and Space key, updates aria-checked, and blocks interaction when disabled', () => {
    const fixture = TestBed.createComponent(Wave1TestHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    const switchBtn = el.querySelector('brn-switch button[role="switch"]') as HTMLButtonElement;
    expect(switchBtn).not.toBeNull();
    expect(switchBtn.getAttribute('aria-checked')).toBe('false');
    expect(switchBtn.getAttribute('aria-label')).toBe('Enable security alerts');

    // Focus & click toggle
    switchBtn.focus();
    expect(document.activeElement).toBe(switchBtn);
    switchBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.alertsEnabled()).toBe(true);
    expect(switchBtn.getAttribute('aria-checked')).toBe('true');

    // Keyboard Space activation on native switch button
    switchBtn.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    switchBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.alertsEnabled()).toBe(false);
    expect(switchBtn.getAttribute('aria-checked')).toBe('false');

    // Disabled switch rejects clicks
    fixture.componentInstance.switchDisabled.set(true);
    fixture.detectChanges();
    expect(switchBtn.disabled).toBe(true);
    switchBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.alertsEnabled()).toBe(false);
  });

  it('renders all Wave 1 Spartan primitives cleanly under SSR (PLATFORM_ID = server)', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    const fixture = TestBed.createComponent(Wave1TestHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-slot="card"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[data-slot="avatar-group"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('brn-switch')).not.toBeNull();
  });

  it('switch tone: the primary colour, a status colour, or your own class', () => {
    const fixture = TestBed.createComponent(HlmSwitch);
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
});
