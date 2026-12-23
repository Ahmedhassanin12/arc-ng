import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-action-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" (click)="archive()">Archive conversation</button>
    <!-- Place this once in your app. -->
    <hlm-toaster />
  `,
})
export class SonnerActionExample {
  protected archive(): void {
    toast('Conversation archived', {
      action: { label: 'Undo', onClick: () => toast('Conversation restored') },
    });
  }
}
