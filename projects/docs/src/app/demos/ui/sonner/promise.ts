import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-promise-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" (click)="export()">Export customers</button>
    <!-- Place this once in your app. -->
    <hlm-toaster />
  `,
})
export class SonnerPromiseExample {
  protected export(): void {
    const work = new Promise<void>((done) => setTimeout(done, 2000));
    toast.promise(work, {
      loading: 'Preparing the export',
      success: () => 'Export ready',
      error: 'The export failed. Try again.',
    });
  }
}
