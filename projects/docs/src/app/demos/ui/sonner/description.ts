import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-description-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" (click)="invite()">Invite Liam</button>
    <!-- Place this once in your app. -->
    <hlm-toaster />
  `,
})
export class SonnerDescriptionExample {
  protected invite(): void {
    toast.success('Invite sent to Liam', { description: 'The link works for 7 days.' });
  }
}
