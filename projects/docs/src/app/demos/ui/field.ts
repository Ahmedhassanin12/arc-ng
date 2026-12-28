import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports, HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmFieldImports, HlmInputImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="w-full max-w-sm" novalidate (submit)="send($event)">
      <hlm-field-group>
        <hlm-field>
          <label hlmFieldLabel>Full name</label>
          <input hlmInput type="text" autocomplete="name" [formControl]="name" />
          <hlm-field-error>Enter the name of the person you invite</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <label hlmFieldLabel>Work email</label>
          <input hlmInput type="email" autocomplete="email" [formControl]="email" />
          <p hlmFieldDescription>We send the invitation to this address.</p>
          <hlm-field-error validator="required">Enter an email address</hlm-field-error>
          <hlm-field-error validator="email">Add the &#64;, as in maya&#64;northstar.example</hlm-field-error>
        </hlm-field>
        <div class="flex flex-wrap items-center gap-3">
          <button hlmBtn type="submit">Invite member</button>
          <p class="text-sm text-muted-foreground" role="status">{{ sent() }}</p>
        </div>
      </hlm-field-group>
    </form>
  `,
})
export class FieldDemo {
  protected readonly name = new FormControl('', { nonNullable: true, validators: Validators.required });
  protected readonly email = new FormControl('maya.northstar.example', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly sent = signal('');

  protected send(event: Event): void {
    event.preventDefault();
    this.name.markAsTouched();
    this.email.markAsTouched();
    this.sent.set(this.name.valid && this.email.valid ? `Invitation sent to ${this.email.value}` : '');
  }
}
