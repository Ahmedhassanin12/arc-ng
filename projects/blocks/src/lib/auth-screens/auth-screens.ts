import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
 *   (providerSelect)="onSso($event)" />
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
  ],
  providers: [
    provideIcons({ lucideEye, lucideEyeOff, lucideAlertCircle, lucideCheckCircle2, lucideMail }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <div class="mx-auto w-full max-w-md">
      <div class="mb-5 flex justify-center">
        <arc-segmented [options]="modeOptions" [value]="mode()" (valueChange)="switchMode($event ?? 'sign-in')" label="Authentication mode" />
      </div>

      <article class="rounded-lg shadow-panel border border-border bg-card p-5 text-card-foreground sm:p-6">
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" aria-label="Loading authentication form">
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
            <div class="grid gap-2.5 sm:grid-cols-2">
              @for (provider of providers(); track provider.id) {
                <button
                  hlmBtn
                  variant="outline"
                  type="button"
                  (click)="providerSelect.emit(provider)"
                >
                  {{ provider.label }}
                </button>
              }
            </div>
            <div class="my-5 flex items-center gap-3 text-sm text-muted-foreground">
              <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
              <span>or continue with email</span>
              <span class="h-px flex-1 bg-border" aria-hidden="true"></span>
            </div>
          }

          <form class="grid gap-1" novalidate (submit)="onSubmit($event)">
            @if (mode() === 'sign-up') {
              <div class="grid gap-1.5">
                <label [for]="uid + '-name'" class="text-sm font-medium text-foreground"
                  >Full name</label
                >
                <input
                  hlmInput
                  [id]="uid + '-name'"
                  type="text"
                  autocomplete="name"
                  placeholder="Maya Patel"
                  [value]="name()"
                  [forceInvalid]="!!errors()['name']" [aria-describedby]="errors()['name'] ? uid + '-name-error' : null"
                  (input)="onFieldInput('name', $event)"
                />
                <p [id]="uid + '-name-error'" class="min-h-5 text-sm text-danger" role="alert">{{ errors()['name'] }}</p>
              </div>
            }

            <div class="grid gap-1.5">
              <label [for]="uid + '-email'" class="text-sm font-medium text-foreground"
                >Email address</label
              >
              <input
                hlmInput
                [id]="uid + '-email'"
                type="email"
                autocomplete="email"
                placeholder="you@company.com"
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
                    >Password</label
                  >
                  @if (mode() === 'sign-in') {
                    <button
                      type="button"
                      (click)="switchMode('reset')"
                      class="cursor-pointer rounded-sm text-sm font-medium text-primary outline-none underline decoration-input underline-offset-4 hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                    >
                      Forgot password?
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
                    [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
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
                    <span class="min-h-5 w-12 text-end text-sm text-muted-foreground" aria-live="polite">{{
                      password() ? strengthLabel() : ''
                    }}</span>
                  </div>
                }
                <p [id]="uid + '-password-error'" class="min-h-5 text-sm text-danger" role="alert">{{ errors()['password'] }}</p>
              </div>
            }

            @if (mode() === 'sign-in') {
              <label class="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
                <hlm-checkbox [checked]="rememberMe()" (checkedChange)="rememberMe.set($event)" />
                <span>Remember me on this device</span>
              </label>
            }

            <button hlmBtn type="submit" class="mt-4 w-full" [disabled]="submitting()">
              @if (mode() === 'reset') {
                <ng-icon name="lucideMail" aria-hidden="true" />
              }
              {{ submitLabel() }}
            </button>
          </form>

          <p class="mt-5 text-center text-sm text-muted-foreground">
            @if (mode() === 'sign-in') {
              Don't have an account?
              <button
                type="button"
                (click)="switchMode('sign-up')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                Create one
              </button>
            } @else if (mode() === 'sign-up') {
              Already have an account?
              <button
                type="button"
                (click)="switchMode('sign-in')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                Sign in
              </button>
            } @else {
              Remembered your password?
              <button
                type="button"
                (click)="switchMode('sign-in')"
                class="cursor-pointer font-medium text-primary underline decoration-input underline-offset-4 hover:decoration-current rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                Back to sign in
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
  /** Displays skeleton placeholders when `true`. */
  readonly loading = input(false);

  /** Active auth view (two-way bindable). */
  readonly mode = model<AuthMode>('sign-in');

  /** Emitted when a validated form is submitted. */
  readonly authSubmit = output<AuthSubmitPayload>();
  /** Emitted when a provider SSO button is clicked. */
  readonly providerSelect = output<AuthProvider>();

  protected readonly modeOptions: SegmentOption<AuthMode>[] = [
    { value: 'sign-in', label: 'Sign in' },
    { value: 'sign-up', label: 'Sign up' },
    { value: 'reset', label: 'Reset' },
  ];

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
        return 'Create your account';
      case 'reset':
        return 'Reset your password';
      default:
        return `Sign in to ${this.brandName()}`;
    }
  });

  protected readonly subheading = computed(() => {
    switch (this.mode()) {
      case 'sign-up':
        return 'Use your work email so teammates can find you.';
      case 'reset':
        return 'Enter your email and we will send a reset link.';
      default:
        return 'Enter your email and password.';
    }
  });

  protected readonly submitLabel = computed(() => {
    if (this.submitting())
      return this.mode() === 'reset'
        ? 'Sending link…'
        : this.mode() === 'sign-up'
          ? 'Creating account…'
          : 'Signing in…';
    switch (this.mode()) {
      case 'sign-up':
        return 'Create account';
      case 'reset':
        return 'Send reset link';
      default:
        return 'Sign in';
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

  protected readonly strengthLabel = computed(() => {
    const s = this.passwordStrength();
    if (s <= 1) return 'Weak';
    if (s <= 2) return 'Fair';
    if (s === 3) return 'Good';
    return 'Strong';
  });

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
      errs['name'] = 'Enter your full name.';
    }
    if (!emailRe.test(this.email().trim())) {
      errs['email'] = 'Enter a valid email address.';
    }
    // Only a new password has rules. An existing one may be older than them.
    if (mode === 'sign-up' && this.password().length < 8) {
      errs['password'] = 'Use at least 8 characters.';
    } else if (mode === 'sign-in' && !this.password()) {
      errs['password'] = 'Enter your password.';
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
