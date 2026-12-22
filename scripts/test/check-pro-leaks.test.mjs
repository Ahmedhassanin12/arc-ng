import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { collectFingerprints, findLeaks } from '../check-pro-leaks.mjs';

const dir = mkdtempSync(join(tmpdir(), 'arc-ng-leaks-'));
after(() => rmSync(dir, { recursive: true, force: true }));

mkdirSync(join(dir, 'blocks', 'gauge'), { recursive: true });
writeFileSync(
  join(dir, 'blocks', 'gauge', 'gauge.ts'),
  `export class ArcGauge {
  readonly publicLabel = input('');
  protected readonly needleAngle = computed(() => 1);
  private sweepTowards(target: number): void {}
}
`,
);
const fingerprints = collectFingerprints(dir, 'known elsewhere: publicLabel');

test('fingerprints are member names that public source does not use', () => {
  assert.deepEqual(fingerprints.get('gauge'), ['needleAngle', 'sweepTowards']);
});

test('reports Pro members and source maps, and accepts clean files', () => {
  const write = (name, text) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };
  const clean = write('clean.js', 'class A{publicLabel=1}');
  const leaky = write('leaky.js', 'class A{needleAngle=1}');
  const map = write('main.js.map', '{}');
  assert.deepEqual(findLeaks([clean], fingerprints), []);
  assert.equal(findLeaks([clean, leaky, map], fingerprints).length, 2);
});
