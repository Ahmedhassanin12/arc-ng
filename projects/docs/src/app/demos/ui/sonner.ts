import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  template: `
    <button hlmBtn variant="outline" type="button" (click)="archive()">Archive project</button>
    <hlm-toaster />
  `,
})
export class SonnerDemo {
  protected archive(): void {
    toast.success('Project archived', {
      action: { label: 'Undo', onClick: () => toast('Project restored') },
    });
  }
}
