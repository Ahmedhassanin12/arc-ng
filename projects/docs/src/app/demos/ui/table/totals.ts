import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTableImports } from '@arc-ng/ui';

@Component({
  selector: 'app-table-totals-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTableImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmTableContainer class="max-w-md rounded-lg border border-border bg-card shadow-panel">
      <table hlmTable>
        <caption hlmCaption>Usage in December</caption>
        <thead hlmTHead>
          <tr hlmTr><th hlmTh>Service</th><th hlmTh class="text-end">Cost</th></tr>
        </thead>
        <tbody hlmTBody>
          <tr hlmTr><td hlmTd>Storage</td><td hlmTd class="text-end tabular-nums">$24.00</td></tr>
          <tr hlmTr><td hlmTd>Bandwidth</td><td hlmTd class="text-end tabular-nums">$18.50</td></tr>
          <tr hlmTr><td hlmTd>Backups</td><td hlmTd class="text-end tabular-nums">$6.00</td></tr>
        </tbody>
        <tfoot hlmTFoot>
          <tr hlmTr><th hlmTh scope="row">Total</th><td hlmTd class="text-end tabular-nums">$48.50</td></tr>
        </tfoot>
      </table>
    </div>
  `,
})
export class TableTotalsExample {}
