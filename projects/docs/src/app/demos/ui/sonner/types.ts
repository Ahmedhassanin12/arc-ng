import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-types-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex flex-wrap justify-center gap-3">
      <button hlmBtn variant="outline" type="button" (click)="success()">Success</button>
      <button hlmBtn variant="outline" type="button" (click)="info()">Info</button>
      <button hlmBtn variant="outline" type="button" (click)="warning()">Warning</button>
      <button hlmBtn variant="outline" type="button" (click)="error()">Error</button>
    </div>
    <!-- Place this once in your app. -->
    <hlm-toaster />
  `,
})
export class SonnerTypesExample {
  protected success(): void {
    toast.success('Invoice sent');
  }

  protected info(): void {
    toast.info('A new version is ready');
  }

  protected warning(): void {
    toast.warning('You have used 80% of your plan');
  }

  protected error(): void {
    toast.error('Could not send the invoice. Try again.');
  }
}
