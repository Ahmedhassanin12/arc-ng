import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  ArcSegmented,
  HlmButtonImports,
  HlmCheckboxImports,
  HlmInputImports,
  HlmSkeletonImports,
  type SegmentOption,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideCheckCircle2,
  lucideEye,
  lucideEyeOff,
  lucideMail,
} from '@ng-icons/lucide';

export type AuthMode = 'sign-in' | 'sign-up' | 'reset';

export interface AuthProvider {
  /** Stable provider id (e.g. `'github'`, `'google'`). */
  readonly id: string;
  /** Button label. */
  readonly label: string;
  /** Optional name of an icon your app gives to `provideIcons`, shown before the label. */
  readonly icon?: string;
}

export interface AuthSubmitPayload {
  /** Active auth mode when submitted. */
  readonly mode: AuthMode;
  /** Submitted email address. */
  readonly email: string;
  /** Submitted password (omitted in `reset` mode). */
  readonly password?: string;
  /** Submitted full name (included in `sign-up` mode). */
  readonly name?: string;
  /** Remember-me preference (included in `sign-in` mode). */
  readonly rememberMe?: boolean;
}

/** Every text of the block. Pass the ones you want to change to `labels`. */
export interface AuthLabels {
  /** Name of the switch above the form, for screen readers. */
  readonly modes: string;
  /** First choice of the switch. */
  readonly signInMode: string;
  /** Second choice of the switch. */
  readonly signUpMode: string;
  /** Third choice of the switch. */
  readonly resetMode: string;
  /** Heading when signing in. Without one, "Sign in to" and the brand name. */
  readonly signInTitle: string;
  /** Line below the heading when signing in. */
  readonly signInText: string;
  /** Heading when creating an account. */
  readonly signUpTitle: string;
  /** Line below the heading when creating an account. */
  readonly signUpText: string;
  /** Heading when resetting the password. */
  readonly resetTitle: string;
  /** Line below the heading when resetting the password. */
  readonly resetText: string;
  /** Between the provider buttons and the form. */
  readonly divider: string;
  /** Label of the name field. */
  readonly name: string;
  /** Example in the empty name field. */
  readonly namePlaceholder: string;
  /** Shown when the name is missing. */
  readonly nameError: string;
  /** Label of the email field. */
  readonly email: string;
  /** Example in the empty email field. */
  readonly emailPlaceholder: string;
  /** Shown when the email address is missing or wrong. */
  readonly emailError: string;
  /** Label of the password field. */
  readonly password: string;
  /** Shown when the password is missing. */
  readonly passwordError: string;
  /** Shown when a new password is too short. */
  readonly newPasswordError: string;
  /** Name of the eye button while the password is hidden. */
  readonly showPassword: string;
  /** Name of the eye button while the password shows. */
  readonly hidePassword: string;
  /** Strength of a new password, from weak to strong. */
  readonly strength: readonly [string, string, string, string];
  /** Link to the reset form. */
  readonly forgotPassword: string;
  /** Label of the checkbox. */
  readonly rememberMe: string;
  /** Button that signs in. */
  readonly signIn: string;
  /** The same button while `submitting`. */
  readonly signingIn: string;
  /** Button that creates the account. */
  readonly signUp: string;
  /** The same button while `submitting`. */
  readonly signingUp: string;
  /** Button that sends the link. */
  readonly reset: string;
  /** The same button while `submitting`. */
  readonly resetting: string;
  /** Question below the sign-in form. */
  readonly noAccount: string;
  /** Link after that question. */
  readonly goToSignUp: string;
  /** Question below the form for a new account. */
  readonly haveAccount: string;
  /** Link after that question. */
  readonly goToSignIn: string;
  /** Question below the reset form. */
  readonly remembered: string;
  /** Link after that question. */
  readonly backToSignIn: string;
  /** Read out while `loading`. */
  readonly loading: string;
}

const LABELS: Omit<AuthLabels, 'signInTitle'> = {
  modes: 'Authentication mode',
  signInMode: 'Sign in',
  signUpMode: 'Sign up',
  resetMode: 'Reset',
  signInText: 'Enter your email and password.',
  signUpTitle: 'Create your account',
  signUpText: 'Use your work email so teammates can find you.',
  resetTitle: 'Reset your password',
  resetText: 'Enter your email and we will send a reset link.',
  divider: 'or continue with email',
  name: 'Full name',
  namePlaceholder: 'Maya Patel',
  nameError: 'Enter your full name.',
  email: 'Email address',
  emailPlaceholder: 'you@company.com',
  emailError: 'Enter a valid email address.',
  password: 'Password',
  passwordError: 'Enter your password.',
  newPasswordError: 'Use at least 8 characters.',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  strength: ['Weak', 'Fair', 'Good', 'Strong'],
  forgotPassword: 'Forgot password?',
  rememberMe: 'Remember me on this device',
  signIn: 'Sign in',
  signingIn: 'Signing in…',
  signUp: 'Create account',
  signingUp: 'Creating account…',
  reset: 'Send reset link',
  resetting: 'Sending link…',
  noAccount: "Don't have an account?",
  goToSignUp: 'Create one',
  haveAccount: 'Already have an account?',
  goToSignIn: 'Sign in',
  remembered: 'Remembered your password?',
  backToSignIn: 'Back to sign in',
  loading: 'Loading authentication form',
};

let nextId = 0;

/**
 * Block: Auth Screens (free)
 * Sign in, sign up, and password reset card with SSO providers, password visibility
 * toggle, strength indicator, inline validation, and accessible status alerts.
 *
 * @example
 * <arc-auth-screens
 *   brandName="Arc-NG"
 *   [(mode)]="authMode"
 *   (authSubmit)="onAuthSubmit($event)"
 *   (providerSelect)="onSso($event)">
 *   <ng-template #terms>You agree to our <a href="/terms">terms</a>.</ng-template>
 * </arc-auth-screens>
 */
@Component({
  selector: 'arc-auth-screens',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcSegmented,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmInputImports,
    HlmSkeletonImports,
    NgIcon,
    NgTemplateOutlet,
  ],
  providers: [
    provideIcons({ lucideEye, lucideEyeOff, lucideAlertCircle, lucideCheckCircle2, lucideMail }),
  ],
  host: { class: '@container block min-w-0' },
  template: `
    <div class="mx-auto w-full max-w-md">
      <div class="mb-5 flex justify-center">
        <arc-segmented [options]="modeOptions()" [value]="mode()" (valueChange)="switchMode($event ?? 'sign-in')" [label]="text().modes" />
      </div>

      <article class="rounded-lg shadow-panel border border-border bg-card p-5 text-card-foreground @sm:p-6">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" [attr.aria-label]="text().loading">
            <hlm-skeleton class="mx-auto size-9 rounded-md" />
            <hlm-skeleton class="mx-auto h-5 w-40" />
            <hlm-skeleton class="h-9 w-full" />
            <hlm-skeleton class="h-9 w-full" />
            <hlm-skeleton class="h-9 w-full" />
          </div>
        } @else {
          <header class="mb-6 text-center">
            <span
              class="mx-auto grid size-9 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground"
              aria-hidden="true"
            >
              {{ brandInitial() }}
            </span>
            <h2 class="mt-3 text-title font-semibold">{{ heading() }}</h2>
            <p class="mt-1 text-sm text-muted-foreground">{{ subheading() }}</p>
          </header>

          @if (errorMessage()) {
            <p
              role="alert"
              class="mb-4 flex items-center gap-2 rounded-md border border-danger px-3 py-2 text-sm text-foreground"
            >
              <ng-icon
                name="lucideAlertCircle"
                class="icon-4 shrink-0 icon-danger"
                aria-hidden="true"
              />
              <span>{{ errorMessage() }}</span>
            </p>
          }

          @if (successMessage()) {
            <p
              role="status"
              class="mb-4 flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-foreground"
            >
              <ng-icon
                name="lucideCheckCircle2"
                class="icon-4 shrink-0 icon-success"
                aria-hidden="true"
              />
              <span>{{ successMessage() }}</span>
            </p>
          }

          @if (mode() !== 'reset' && providers().length > 0) {
            <div class="grid gap-2.5 @sm:grid-cols-2">
              @for (provider of providers(); track provider.id) {
                <button
                  hlmBtn
                  variant="outline"
                  type="button"
                  [disabled]="submitting()"
                  (click)="providerSelect.emit(provider)"
                >
                  @if (provider.icon) {
                    <ng-icon [name]="provider.icon" aria-hidden="true" />
                  }
                  {{ provider.label }}
                </button>
              }
            </div>
            <div class="my-5 flex items-center gap-3 text-sm text-muted-foreground">
              <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
              <span>{{ text().divider }}</span>
              <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
            </div>
          }

          <form class="grid gap-1" novalidate (submit)="onSubmit($event)">
            @if (mode() === 'sign-up') {
              <div class="grid gap-1.5">
                <label [for]="uid + '-name'" class="text-sm font-medium text-foreground"
                  >{{ text().name }}</label
                >
                <input
                  hlmInput
                  [id]="uid + '-name'"
                  type="text"
                  autocomplete="name"
                  [placeholder]="text().namePlaceholder"
                  [value]="name()"
                  [forceInvalid]="!!errors()['name']" [aria-describedby]="errors()['name'] ? uid + '-name-error' : null"
                  (input)="onFieldInput('name', $event)"
                />
                <p [id]="uid + '-name-error'" class="min-h-5 text-sm text-danger" role="alert">{{ errors()['name'] }}</p>
              </div>
            }

            <div class="grid gap-1.5">
              <label [for]="uid + '-email'" class="text-sm font-medium text-foreground"
                >{{ text().email }}</label
              >
              <input
                hlmInput
                [id]="uid + '-email'"
                type="email"
                autocomplete="email"
                [placeholder]="text().emailPlaceholder"
                [value]="email()"
                [forceInvalid]="!!errors()['email']" [aria-describedby]="errors()['email'] ? uid + '-email-error' : null"
                (input)="onFieldInput('email', $event)"
              />
              <p [id]="uid + '-email-error'" class="min-h-5 text-sm text-danger" role="alert">{{ errors()['email'] }}</p>
            </div>

            @if (mode() !== 'reset') {
              <div class="grid gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label [for]="uid + '-password'" class="text-sm font-medium text-foreground"
                    >{{ text().password }}</label
                  >
                  @if (mode() === 'sign-in') {
                    <button
                      type="button"
                      (click)="switchMode('reset')"
                      class="cursor-pointer rounded-sm text-sm font-medium text-primary outline-none underline decoration-input underline-offset-4 hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                    >
                      {{ text().forgotPassword }}
                    </button>
                  }
                </div>
                <div class="relative">
                  <input
                    hlmInput
                    [id]="uid + '-password'"
                    class="pe-9 pointer-coarse:pe-11"
                    [type]="showPassword() ? 'text' : 'password'"
                    [attr.autocomplete]="mode() === 'sign-up' ? 'new-password' : 'current-password'"
                    placeholder="••••••••"
                    [value]="password()"
                    [forceInvalid]="!!errors()['password']" [aria-describedby]="errors()['password'] ? uid + '-password-error' : null"
                    (input)="onFieldInput('password', $event)"
                  />
                  <button
                    type="button"
                    (click)="showPassword.set(!showPassword())"
                    [attr.aria-label]="showPassword() ? text().hidePassword : text().showPassword"
                    class="cursor-pointer absolute end-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:end-0 pointer-coarse:size-11"
                  >
                    <ng-icon
                      [name]="showPassword() ? 'lucideEyeOff' : 'lucideEye'"
                      class="icon-4"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                @if (mode() === 'sign-up') {
                  <div class="mt-1 flex items-center gap-2">
                    <div class="grid flex-1 grid-cols-4 gap-1">
                      @for (bar of [1, 2, 3, 4]; track bar) {
                        <span
                          class="h-1 rounded-full transition-colors duration-(--duration-fast)"
                          [class]="
                            password() && bar <= passwordStrength()
                              ? strengthBarColor()
                              : 'bg-accent'
                          "
                        ></span>
                      }
                    </div>
                    <!-- As wide as the longest word, so the bars stay still. -->
                    <span class="grid min-w-12 text-end text-sm text-muted-foreground *:col-start-1 *:row-start-1">
                      @for (word of text().strength; track $index) {
                        <span class="invisible" aria-hidden="true">{{ word }}</span>
                      }
                      <span aria-live="polite">{{ password() ? strengthLabel() : '' }}</span>
                    </span>
                  </div>
                }
                <p [id]="uid + '-password-error'" class="min-h-5 text-sm text-danger" role="alert">{{ errors()['password'] }}</p>
              </div>
            }

            @if (mode() === 'sign-in') {
              <label class="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
                <hlm-checkbox [checked]="rememberMe()" (checkedChange)="rememberMe.set($event)" />
                <span>{{ text().rememberMe }}</span>
              </label>
            }

            <button hlmBtn type="submit" class="mt-4 w-full" [disabled]="submitting()">
              @if (mode() === 'reset') {
                <ng-icon name="lucideMail" aria-hidden="true" />
              }
              {{ submitLabel() }}
            </button>

            @if (mode() === 'sign-up' && terms(); as template) {
              <div class="mt-3 text-center text-sm text-muted-foreground">
                <ng-container [ngTemplateOutlet]="template" />
              </div>
            }
          </form>

          <p class="mt-5 text-center text-sm text-muted-foreground">
            @if (mode() === 'sign-in') {
              {{ text().noAccount }}
              <button
                type="button"
                (click)="switchMode('sign-up')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                {{ text().goToSignUp }}
              </button>
            } @else if (mode() === 'sign-up') {
              {{ text().haveAccount }}
              <button
                type="button"
                (click)="switchMode('sign-in')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                {{ text().goToSignIn }}
              </button>
            } @else {
              {{ text().remembered }}
              <button
                type="button"
                (click)="switchMode('sign-in')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                {{ text().backToSignIn }}
              </button>
            }
          </p>
        }
      </article>
    </div>
  `,
})
export class ArcAuthScreens {
  /** Start of the field ids, so several can be on one page. */
  protected readonly uid = `arc-auth-${nextId++}`;

  /** Brand name shown in the card header. */
  readonly brandName = input('Arc-NG');
  /** Optional SSO/social provider buttons shown on sign-in and sign-up. */
  readonly providers = input<readonly AuthProvider[]>([
    { id: 'github', label: 'GitHub' },
    { id: 'google', label: 'Google' },
  ]);
  /** Disables submit button while a request is in flight. */
  readonly submitting = input(false);
  /** Optional server-side error alert message. */
  readonly errorMessage = input<string>();
  /** Optional success alert message (e.g. reset link sent). */
  readonly successMessage = input<string>();
  /** Your own texts, for example in another language. The ones you leave out stay in English. */
  readonly labels = input<Partial<AuthLabels>>({});
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);

  /** Active auth view (two-way bindable). */
  readonly mode = model<AuthMode>('sign-in');

  /** Emitted when a validated form is submitted. */
  readonly authSubmit = output<AuthSubmitPayload>();
  /** Emitted when a provider SSO button is clicked. */
  readonly providerSelect = output<AuthProvider>();

  /** Optional `<ng-template #terms>`, shown below the button that creates an account. */
  protected readonly terms = contentChild<TemplateRef<unknown>>('terms');

  protected readonly text = computed<AuthLabels>(() => ({
    ...LABELS,
    signInTitle: `Sign in to ${this.brandName()}`,
    ...this.labels(),
  }));

  protected readonly modeOptions = computed<SegmentOption<AuthMode>[]>(() => [
    { value: 'sign-in', label: this.text().signInMode },
    { value: 'sign-up', label: this.text().signUpMode },
    { value: 'reset', label: this.text().resetMode },
  ]);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly rememberMe = signal(true);
  protected readonly showPassword = signal(false);
  protected readonly errors = signal<Readonly<Record<string, string>>>({});

  protected readonly brandInitial = computed(
    () => this.brandName().trim().charAt(0).toUpperCase() || 'A',
  );

  protected readonly heading = computed(() => {
    switch (this.mode()) {
      case 'sign-up':
        return this.text().signUpTitle;
      case 'reset':
        return this.text().resetTitle;
      default:
        return this.text().signInTitle;
    }
  });

  protected readonly subheading = computed(() => {
    switch (this.mode()) {
      case 'sign-up':
        return this.text().signUpText;
      case 'reset':
        return this.text().resetText;
      default:
        return this.text().signInText;
    }
  });

  protected readonly submitLabel = computed(() => {
    const text = this.text();
    switch (this.mode()) {
      case 'sign-up':
        return this.submitting() ? text.signingUp : text.signUp;
      case 'reset':
        return this.submitting() ? text.resetting : text.reset;
      default:
        return this.submitting() ? text.signingIn : text.signIn;
    }
  });

  protected readonly passwordStrength = computed(() => {
    const p = this.password();
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  });

  protected readonly strengthBarColor = computed(() => {
    const s = this.passwordStrength();
    if (s <= 1) return 'bg-danger';
    if (s <= 2) return 'bg-warning';
    return 'bg-success';
  });

  protected readonly strengthLabel = computed(
    () => this.text().strength[Math.max(0, this.passwordStrength() - 1)],
  );

  protected switchMode(next: AuthMode): void {
    this.errors.set({});
    this.mode.set(next);
  }

  protected onFieldInput(field: 'name' | 'email' | 'password', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (field === 'name') this.name.set(value);
    else if (field === 'email') this.email.set(value);
    else this.password.set(value);

    if (this.errors()[field]) {
      const next = { ...this.errors() };
      delete next[field];
      this.errors.set(next);
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const errs: Record<string, string> = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mode = this.mode();

    if (mode === 'sign-up' && this.name().trim().length < 2) {
      errs['name'] = this.text().nameError;
    }
    if (!emailRe.test(this.email().trim())) {
      errs['email'] = this.text().emailError;
    }
    // Only a new password has rules. An existing one may be older than them.
    if (mode === 'sign-up' && this.password().length < 8) {
      errs['password'] = this.text().newPasswordError;
    } else if (mode === 'sign-in' && !this.password()) {
      errs['password'] = this.text().passwordError;
    }

    this.errors.set(errs);
    if (Object.keys(errs).length > 0) return;

    this.authSubmit.emit({
      mode,
      email: this.email().trim(),
      ...(mode !== 'reset' ? { password: this.password() } : {}),
      ...(mode === 'sign-up' ? { name: this.name().trim() } : {}),
      ...(mode === 'sign-in' ? { rememberMe: this.rememberMe() } : {}),
    });
  }
}
