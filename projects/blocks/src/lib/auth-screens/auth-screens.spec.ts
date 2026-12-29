import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { provideIcons } from '@ng-icons/core';
import { By } from '@angular/platform-browser';
import { ArcAuthScreens, type AuthLabels, type AuthSubmitPayload } from './auth-screens';

@Component({ imports: [ArcAuthScreens], template: '<arc-auth-screens mode="sign-up" /><arc-auth-screens mode="sign-up" />' })
class TwoForms {}

it('connects every label to its own field, also with two forms on a page', async () => {
  const fixture = TestBed.createComponent(TwoForms);
  await fixture.whenStable();
  const page: HTMLElement = fixture.nativeElement;
  const labels = [...page.querySelectorAll<HTMLLabelElement>('label[for]')];
  expect(labels.length).toBeGreaterThan(5);
  for (const label of labels) {
    const fields = page.querySelectorAll(`[id="${label.htmlFor}"]`);
    expect(fields.length).toBe(1);
    expect(label.closest('arc-auth-screens')).toBe(fields[0].closest('arc-auth-screens'));
  }
});

function render(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(ArcAuthScreens);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const sent: AuthSubmitPayload[] = [];
  fixture.componentInstance.authSubmit.subscribe((payload) => sent.push(payload));
  return {
    el,
    sent,
    type(selector: string, value: string) {
      const field = el.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    },
    submit() {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
    },
    async click(text: string) {
      [...el.querySelectorAll('button')].find((button) => button.textContent?.trim() === text)!.click();
      await fixture.whenStable();
    },
  };
}

it('signs in with any existing password, but asks for 8 characters in a new one', () => {
  const signIn = render();
  signIn.type('[type=email]', 'maya@example.com');
  signIn.submit();
  expect(signIn.el.textContent).toContain('Enter your password.');
  signIn.type('[type=password]', 'short1');
  signIn.submit();
  expect(signIn.sent).toEqual([{ mode: 'sign-in', email: 'maya@example.com', password: 'short1', rememberMe: true }]);

  const signUp = render({ mode: 'sign-up' });
  signUp.type('[type=password]', 'short1');
  signUp.submit();
  expect(signUp.el.textContent).toContain('Use at least 8 characters.');
  expect(signUp.sent).toEqual([]);
});

it('describes a wrong field with its error', () => {
  const { el, submit } = render();
  const email = el.querySelector('[type=email]')!;
  expect(email.hasAttribute('aria-describedby')).toBe(false);
  submit();
  expect(el.querySelector(`[id="${email.getAttribute('aria-describedby')}"]`)!.textContent).toBe('Enter a valid email address.');
});

it('clears the errors when the switch above the form changes the mode', async () => {
  const { el, submit, click } = render();
  submit();
  expect(el.textContent).toContain('Enter a valid email address.');
  await click('Sign up');
  expect(el.textContent).toContain('Create your account');
  expect(el.textContent).not.toContain('Enter a valid email address.');
});

/** Every text, so the compiler finds one that is missing here. */
const GERMAN: AuthLabels = {
  modes: 'Art der Anmeldung',
  signInMode: 'Anmelden',
  signUpMode: 'Registrieren',
  resetMode: 'Zurücksetzen',
  signInTitle: 'Bei Northstar anmelden',
  signInText: 'Gib deine E-Mail-Adresse und dein Passwort ein.',
  signUpTitle: 'Konto erstellen',
  signUpText: 'Mit deiner Arbeitsadresse findet dich dein Team.',
  resetTitle: 'Passwort zurücksetzen',
  resetText: 'Wir schicken dir einen Link.',
  divider: 'oder mit E-Mail',
  name: 'Vollständiger Name',
  namePlaceholder: 'Mia Berger',
  nameError: 'Gib deinen vollständigen Namen ein.',
  email: 'E-Mail-Adresse',
  emailPlaceholder: 'du@firma.de',
  emailError: 'Gib eine gültige E-Mail-Adresse ein.',
  password: 'Passwort',
  passwordError: 'Gib dein Passwort ein.',
  newPasswordError: 'Nimm mindestens 8 Zeichen.',
  showPassword: 'Passwort zeigen',
  hidePassword: 'Passwort verbergen',
  strength: ['Schwach', 'Mittel', 'Gut', 'Stark'],
  forgotPassword: 'Passwort vergessen?',
  rememberMe: 'Angemeldet bleiben',
  signIn: 'Jetzt anmelden',
  signingIn: 'Wird angemeldet…',
  signUp: 'Jetzt registrieren',
  signingUp: 'Konto wird erstellt…',
  reset: 'Link senden',
  resetting: 'Link wird gesendet…',
  noAccount: 'Noch kein Konto?',
  goToSignUp: 'Neu anlegen',
  haveAccount: 'Schon ein Konto?',
  goToSignIn: 'Zur Anmeldung',
  remembered: 'Passwort wieder da?',
  backToSignIn: 'Zurück',
  loading: 'Formular wird geladen',
};

/** Everything a person can read or hear. */
function words(el: HTMLElement): string {
  const attributes = [...el.querySelectorAll('*')].flatMap((node) => ['aria-label', 'placeholder'].map((name) => node.getAttribute(name) ?? ''));
  return [el.textContent, ...attributes].join(' ').replace(/\s+/g, ' ');
}

it('shows every text in another language', () => {
  const english = /\b(the|your|you|sign|password|email address|account|enter|remember|create|loading|link reset|weak|strong)\b/i;
  const seen: string[] = [];
  for (const mode of ['sign-in', 'sign-up', 'reset']) {
    for (const state of [{}, { submitting: true }, { loading: true }]) {
      const { el, submit, type } = render({ mode, brandName: 'Northstar', labels: GERMAN, ...state });
      if (!('loading' in state)) {
        if (mode === 'sign-up') type('[type=password]', 'kurz');
        seen.push(words(el));
        el.querySelector<HTMLButtonElement>('[aria-label="Passwort zeigen"]')?.click();
        submit();
      }
      seen.push(words(el));
      expect(words(el)).not.toMatch(english);
    }
  }
  const all = seen.join(' ');
  for (const text of Object.values(GERMAN).flat()) expect(all).toContain(text);
});

it('keeps English for the texts you leave out', () => {
  const { el } = render({ brandName: 'Northstar', labels: { signIn: 'Continue' } });
  expect(el.querySelector('[type=submit]')!.textContent!.trim()).toBe('Continue');
  expect(el.querySelector('h2')!.textContent).toBe('Sign in to Northstar');
});

@Component({
  imports: [ArcAuthScreens],
  providers: [provideIcons({ badge: '<svg id="badge"></svg>' })],
  template: `<arc-auth-screens [(mode)]="mode" [providers]="[{ id: 'sso', label: 'Single sign-on', icon: 'badge' }]">
    <ng-template #terms>You agree to our <a href="/terms">terms</a>.</ng-template>
  </arc-auth-screens>`,
})
class WithTerms {
  mode = 'sign-in' as const;
}

it('shows the icon of a provider, and the terms only when creating an account', async () => {
  const fixture = TestBed.createComponent(WithTerms);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const provider = [...el.querySelectorAll('button')].find((button) => button.textContent!.includes('Single sign-on'))!;
  expect(provider.querySelector('ng-icon[aria-hidden=true] #badge')).not.toBeNull();
  expect(el.querySelector('a[href="/terms"]')).toBeNull();
  const block: ArcAuthScreens = fixture.debugElement.query(By.directive(ArcAuthScreens)).componentInstance;
  block.mode.set('sign-up');
  await fixture.whenStable();
  expect(el.querySelector('form a[href="/terms"]')).not.toBeNull();
});

it('disables SSO provider buttons while submitting and emits providerSelect otherwise', () => {
  const fixture = TestBed.createComponent(ArcAuthScreens);
  fixture.componentRef.setInput('providers', [{ id: 'github', label: 'GitHub' }]);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const selected: string[] = [];
  fixture.componentInstance.providerSelect.subscribe((p) => selected.push(p.id));
  const btn = () => [...el.querySelectorAll('button')].find((b) => b.textContent!.includes('GitHub'))!;
  expect(btn().disabled).toBe(false);
  btn().click();
  expect(selected).toEqual(['github']);

  fixture.componentRef.setInput('submitting', true);
  fixture.detectChanges();
  expect(btn().disabled).toBe(true);
  btn().click();
  expect(selected).toEqual(['github']);
});

it('renders errorMessage as alert and successMessage as status', () => {
  const { el } = render({ errorMessage: 'Invalid credentials.', successMessage: 'Reset link sent.' });
  const alert = el.querySelector('p[role="alert"]');
  const status = el.querySelector('p[role="status"]');
  expect(alert?.textContent).toContain('Invalid credentials.');
  expect(status?.textContent).toContain('Reset link sent.');
});
