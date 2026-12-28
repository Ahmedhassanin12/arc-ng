import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcAuthScreens, type AuthLabels, type AuthMode } from '@arc-ng/blocks';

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

@Component({
  selector: 'app-auth-screens-language-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens lang="de" brandName="Northstar" [labels]="labels" [(mode)]="mode" />
  `,
})
export class AuthScreensLanguageExample {
  protected readonly labels = GERMAN;
  protected readonly mode = signal<AuthMode>('sign-in');
}
