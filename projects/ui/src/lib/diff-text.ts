import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

interface DiffToken {
  readonly kind: 'same' | 'del' | 'ins';
  readonly text: string;
}

function tokenize(text: string): string[] {
  return text.split(/(\s+)/).filter((part) => part.length > 0);
}

/** Above this many comparisons, a stretch is first cut at words that both texts have once. */
const MAX_CELLS = 1_000_000;

/** The shortest list of changes, by comparing every word with every word. */
function diffSmall(a: readonly string[], b: readonly string[], add: (kind: DiffToken['kind'], text: string) => void): void {
  const rows = a.length;
  const width = b.length + 1;
  const common = new Uint32Array((rows + 1) * width);
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const at = i * width + j;
      common[at] = a[i] === b[j] ? 1 + common[at + width + 1] : Math.max(common[at + width], common[at + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < rows || j < b.length) {
    if (i < rows && j < b.length && a[i] === b[j]) {
      add('same', a[i++]);
      j++;
    } else if (j >= b.length || (i < rows && common[(i + 1) * width + j] >= common[i * width + j + 1])) {
      add('del', a[i++]);
    } else {
      add('ins', b[j++]);
    }
  }
}

/** Words that both texts have exactly once, in the longest row that keeps the order of both. */
function findAnchors(a: readonly string[], b: readonly string[]): readonly (readonly [number, number])[] {
  const once = (words: readonly string[]) => {
    const places = new Map<string, number>();
    words.forEach((word, index) => word.trim() && places.set(word, places.has(word) ? -1 : index));
    return places;
  };
  const inA = once(a);
  const inB = once(b);
  const pairs = [...inA].map(([word, i]) => [i, inB.get(word) ?? -1] as const).filter(([i, j]) => i >= 0 && j >= 0);
  // For each length, the pair that ends such a row earliest. `previous` leads back through the row.
  const ends: number[] = [];
  const previous: number[] = [];
  pairs.forEach(([, j], index) => {
    let low = 0;
    let high = ends.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (pairs[ends[middle]][1] < j) low = middle + 1;
      else high = middle;
    }
    previous[index] = low > 0 ? ends[low - 1] : -1;
    ends[low] = index;
  });
  const row: (readonly [number, number])[] = [];
  for (let index = ends.at(-1) ?? -1; index >= 0; index = previous[index]) row.push(pairs[index]);
  return row.reverse();
}

/** Word-level diff that keeps all whitespace. Neighbours of one kind come as one piece. */
function diffWords(before: string, after: string): readonly DiffToken[] {
  const out: { kind: DiffToken['kind']; text: string }[] = [];
  const add = (kind: DiffToken['kind'], text: string) => {
    const last = out.at(-1);
    if (!text) return;
    if (last?.kind === kind) last.text += text;
    else out.push({ kind, text });
  };
  const compare = (a: readonly string[], b: readonly string[]): void => {
    let start = 0;
    while (start < a.length && start < b.length && a[start] === b[start]) start++;
    let end = 0;
    while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
    add('same', a.slice(0, start).join(''));
    const restA = a.slice(start, a.length - end);
    const restB = b.slice(start, b.length - end);
    if (restA.length * restB.length <= MAX_CELLS) {
      diffSmall(restA, restB, add);
    } else {
      const anchors = findAnchors(restA, restB);
      if (anchors.length === 0) {
        add('del', restA.join(''));
        add('ins', restB.join(''));
      } else {
        let [fromA, fromB] = [0, 0];
        for (const [i, j] of anchors) {
          compare(restA.slice(fromA, i), restB.slice(fromB, j));
          add('same', restA[i]);
          [fromA, fromB] = [i + 1, j + 1];
        }
        compare(restA.slice(fromA), restB.slice(fromB));
      }
    }
    add('same', a.slice(a.length - end).join(''));
  };
  compare(tokenize(before), tokenize(after));
  return out;
}

/** Words of the diff, for other languages. */
export interface DiffTextLabels {
  /** The number of removed words in the summary. */
  readonly removed: (count: number) => string;
  /** The number of added words in the summary. */
  readonly added: (count: number) => string;
  /** Read out before removed text. It is not shown and not copied. */
  readonly removedStart: string;
  /** Read out after removed text. */
  readonly removedEnd: string;
  /** Read out before added text. */
  readonly addedStart: string;
  /** Read out after added text. */
  readonly addedEnd: string;
  /** Shown when both texts are empty. */
  readonly empty: string;
}

const LABELS: DiffTextLabels = {
  removed: (count) => `-${count} removed`,
  added: (count) => `+${count} added`,
  removedStart: ' removed: ',
  removedEnd: ', end of removed. ',
  addedStart: ' added: ',
  addedEnd: ', end of added. ',
  empty: 'No text to compare.',
};

/**
 * Word-level text diff component with semantic `<del>` / `<ins>` markup,
 * inline and side-by-side split views, and optional word-count summary. Line breaks are kept.
 *
 * @example
 * <arc-diff-text
 *   before="Write concise UI copy for your users."
 *   after="Write clear, active UI copy for your team."
 *   [showSummary]="true" />
 */
@Component({
  selector: 'arc-diff-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="overflow-hidden rounded-lg border border-border bg-card shadow-panel">
      @if (showSummary() && !empty()) {
        <div class="flex flex-wrap items-center gap-3 border-b border-border bg-muted px-4 py-2 text-xs">
          <span class="rounded-sm bg-danger-soft px-2 py-0.5 font-medium text-danger tabular-nums">
            {{ words().removed(counts().removed) }}
          </span>
          <span class="rounded-sm bg-success-soft px-2 py-0.5 font-medium text-success tabular-nums">
            {{ words().added(counts().added) }}
          </span>
        </div>
      }

      @if (empty()) {
        <p class="p-4 text-sm text-muted-foreground">{{ words().empty }}</p>
      } @else if (view() === 'split') {
        <div class="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
          <div class="p-4">
            <p class="mb-2 text-xs font-medium text-muted-foreground">{{ beforeTitle() }}</p>
            <p class="relative text-sm/6 whitespace-pre-wrap text-foreground">
              @for (token of tokens(); track $index) {
                @if (token.kind === 'del') {
                  <del
                    class="rounded-xs bg-danger-soft px-0.5 text-danger line-through before:sr-only before:content-[attr(data-start)] after:sr-only after:content-[attr(data-end)]"
                    [attr.data-start]="words().removedStart"
                    [attr.data-end]="words().removedEnd"
                    >{{ token.text }}</del>
                } @else if (token.kind === 'same') {
                  <span>{{ token.text }}</span>
                }
              }
            </p>
          </div>
          <div class="p-4">
            <p class="mb-2 text-xs font-medium text-muted-foreground">{{ afterTitle() }}</p>
            <p class="relative text-sm/6 whitespace-pre-wrap text-foreground">
              @for (token of tokens(); track $index) {
                @if (token.kind === 'ins') {
                  <ins
                    class="rounded-xs bg-success-soft px-0.5 font-medium text-success no-underline before:sr-only before:content-[attr(data-start)] after:sr-only after:content-[attr(data-end)]"
                    [attr.data-start]="words().addedStart"
                    [attr.data-end]="words().addedEnd"
                    >{{ token.text }}</ins>
                } @else if (token.kind === 'same') {
                  <span>{{ token.text }}</span>
                }
              }
            </p>
          </div>
        </div>
      } @else {
        <p class="p-4 relative text-sm/6 whitespace-pre-wrap text-foreground">
          @for (token of tokens(); track $index) {
            @if (token.kind === 'del') {
              <del
                class="rounded-xs bg-danger-soft px-0.5 text-danger line-through before:sr-only before:content-[attr(data-start)] after:sr-only after:content-[attr(data-end)]"
                [attr.data-start]="words().removedStart"
                [attr.data-end]="words().removedEnd"
                >{{ token.text }}</del>
            } @else if (token.kind === 'ins') {
              <ins
                class="rounded-xs bg-success-soft px-0.5 font-medium text-success no-underline before:sr-only before:content-[attr(data-start)] after:sr-only after:content-[attr(data-end)]"
                [attr.data-start]="words().addedStart"
                [attr.data-end]="words().addedEnd"
                >{{ token.text }}</ins>
            } @else {
              <span>{{ token.text }}</span>
            }
          }
        </p>
      }
    </div>
  `,
})
export class ArcDiffText {
  /** Original text before changes. */
  readonly before = input.required<string>();
  /** Updated text after changes. */
  readonly after = input.required<string>();
  /** Display layout: inline prose or side-by-side split panes. */
  readonly view = input<'inline' | 'split'>('inline');
  /** Shows removed and added word counts when `true`. */
  readonly showSummary = input(false);
  /** Heading for the original pane in split view. */
  readonly beforeTitle = input('Original');
  /** Heading for the updated pane in split view. */
  readonly afterTitle = input('Updated');
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<DiffTextLabels>>({});

  protected readonly words = computed<DiffTextLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly empty = computed(() => !this.before().trim() && !this.after().trim());
  protected readonly tokens = computed(() => diffWords(this.before(), this.after()));
  protected readonly counts = computed(() => {
    let added = 0;
    let removed = 0;
    for (const token of this.tokens()) {
      const words = token.text.split(/\s+/).filter(Boolean).length;
      if (token.kind === 'ins') added += words;
      else if (token.kind === 'del') removed += words;
    }
    return { added, removed };
  });
}
