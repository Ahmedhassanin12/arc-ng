#!/usr/bin/env node
/**
 * Builds everything the docs site knows about components, blocks and written pages:
 *
 * - `projects/docs/src/app/generated/site/`: typed data for the Angular app
 * - `projects/docs/.generated-public/`: a Markdown version of every page, `llms.txt`, and the fonts that `index.html` asks for early
 *
 * Reads only the public registry and the public Pro metadata, so Pro source can never get in.
 * Run `npm run build:registry` first.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { contrast, describeColor, readTokens, resolveToken } from './design-tokens.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'projects', 'docs');
const outDir = join(docs, 'src', 'app', 'generated', 'site');
const publicDir = join(docs, '.generated-public');
const read = (...path) => readFileSync(join(...path), 'utf8').replaceAll('\r\n', '\n');
const readJson = (...path) => JSON.parse(read(...path));

const { extractApiMembers, findMissingDependencies } = await import(pathToFileURL(join(root, 'dist', 'registry', 'index.js')).href);

/* ---------- Component API ---------- */

/** Used where Spartan's source has no description. */
const COMMON_INPUTS = {
  align: 'Side the content lines up with.',
  'aria-describedby': 'Id of the element that describes the control.',
  'aria-invalid': 'Marks the control as invalid for assistive technology.',
  'aria-label': 'Accessible name, when there is no visible label.',
  'aria-labelledby': 'Id of the element that names the control.',
  checked: 'Whether the item is on.',
  class: 'Extra classes. They win over the defaults.',
  closeLabel: 'Accessible name of the close button.',
  disabled: 'Turns the control off.',
  duration: 'Milliseconds before a message disappears.',
  expand: 'Shows all messages in full instead of stacked.',
  forceInvalid: 'Shows the invalid style, whatever the form state is.',
  id: 'Id of the element.',
  inset: 'Aligns the text with items that have an icon.',
  invert: 'Uses the opposite theme.',
  keepOpen: 'Keeps the menu open after a choice.',
  restoreFocus: 'Moves focus back to where it was, if closing would lose it.',
  offset: 'Distance from the edge of the screen.',
  position: 'Where it appears.',
  richColors: 'Colours the whole message by its type.',
  showCloseButton: 'Shows a close button in the corner.',
  showScroll: 'Shows scroll buttons when the list is long.',
  showTrigger: 'Shows the arrow.',
  side: 'Side of the trigger it opens on.',
  size: 'Size of the control.',
  theme: 'Light or dark. Match it to your app.',
  triggered: 'Emitted when the item is chosen.',
  value: 'Current value.',
  variant: 'Visual style.',
  visibleToasts: 'Most messages shown at once.',
  closeButton: 'Shows a close button on each message.',
  hotKey: 'Keys that move focus to the messages.',
  toastOptions: 'Defaults for every message.',
  style: 'Style properties, such as the colours of a message.',
  dateChange: 'Emitted when the picked date changes.',
  buttonId: 'Id of the button, for its label.',
  hostStyles: 'Class that sets the size and shape of the picture.',
  inputId: 'Id of the control, for its label.',
  checkedChange: 'Emitted when it is turned on or off.',
  indeterminate: 'Shows the partly selected state.',
  name: 'Name used when a form is submitted.',
  required: 'Marks the control as required.',
  context: 'Value passed to the content.',
  type: 'Button type.',
  hlmDialogTriggerFor: 'Dialog to open, when the button is outside it.',
  hlmPopoverTriggerFor: 'Popover to open, when the button is outside it.',
  hlmDatePickerAnchorFor: 'Popover to position against this element.',
  hlmDropdownMenuTrigger: 'Template with the menu to open.',
  hlmDropdownMenuTriggerData: 'Data passed to the menu template.',
  hlmDropdownMenuOpened: 'Emitted when the menu opens.',
  hlmDropdownMenuClosed: 'Emitted when the menu closes.',
  hlmDropdownMenuSubTrigger: 'Template with the submenu to open.',
  hlmDropdownMenuSubOpened: 'Emitted when the submenu opens.',
  hlmDropdownMenuSubClosed: 'Emitted when the submenu closes.',
  sideOffset: 'Distance from the trigger, in pixels.',
  offsetX: 'Horizontal shift, in pixels.',
  'aria-modal': 'Whether the rest of the page is off limits while it is open.',
  attachTo: 'Element to position against, instead of the trigger.',
  autoFocus: 'What receives focus when it opens.',
  closeOnOutsidePointerEvents: 'Closes on a press outside.',
  scrollStrategy: 'What happens when the page scrolls.',
  state: 'Open or closed state.',
  stateChanged: 'Emitted when it opens or closes.',
  closed: 'Emitted when it has fully closed.',
  orientation: 'Horizontal or vertical.',
  placeholder: 'Text shown while nothing is chosen.',
  hlmTabsContent: 'Key of the tab that shows this view.',
  hlmTabsTrigger: 'Key of the view this tab opens.',
  tabListClass: 'Extra classes for the list of tabs.',
  paginationButtonClass: 'Extra classes for the scroll buttons.',
  tab: 'Key of the open tab.',
  activationMode: 'Whether arrow keys open a tab at once or only move focus.',
  tabActivated: 'Emitted with the key of the tab that opened.',
  hlmTooltip: 'Text or template to show.',
  hideDelay: 'Milliseconds before it hides.',
  showDelay: 'Milliseconds before it shows.',
  tooltipDisabled: 'Never shows the tooltip.',
  minSelection: 'Fewest dates that can be picked.',
  maxSelection: 'Most dates that can be picked.',
};

function balanced(source, start, open, close) {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === open) depth++;
    else if (source[i] === close && --depth === 0) return source.slice(start + 1, i);
  }
  return '';
}

const quoted = (text) => [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);

/** Turns `ButtonVariants['size']` into the names declared in the `cva` call. */
function variantNames(source, key) {
  const at = source.indexOf('variants: {');
  const variants = at < 0 ? '' : balanced(source, at + 'variants: '.length, '{', '}');
  const found = variants.match(new RegExp(`(?:^|\\n)\\s*${key}: \\{`));
  if (!found) return null;
  const body = balanced(variants, found.index + found[0].length - 1, '{', '}');
  const names = [...body.matchAll(/(?:^|\n)\s*(?:'([^']+)'|(\w+)):/g)].map((m) => m[1] ?? m[2]);
  return names.length ? names.map((name) => `'${name}'`).join(' | ') : null;
}

const brainTypes = new Map();
const brainParents = new Map();
const brainProperties = new Map();
/** Name and parent of a class, from its text after the word `class`. */
function classHeader(text) {
  let header = text.slice(0, text.indexOf('{'));
  while (/<[^<>]*>/.test(header)) header = header.replace(/<[^<>]*>/g, '');
  const [, name, parent] = header.match(/^(\w+)(?:\s+extends\s+(\w+))?/);
  return { name, parent };
}
const brainDir = join(root, 'node_modules', '@spartan-ng', 'brain', 'types');
const typeFiles = readdirSync(brainDir).filter((name) => name.endsWith('.d.ts')).map((name) => read(brainDir, name));
// The dropdown menu forwards inputs of Angular's own menu.
typeFiles.push(read(root, 'node_modules', '@angular', 'cdk', 'types', 'menu.d.ts'));
for (const text of typeFiles) {
  for (const chunk of text.split(/^declare (?:abstract )?class /m).slice(1)) {
    const members = new Map();
    const aliases = new Map(
      [...chunk.matchAll(/"(\w+)": \{ "alias": "([^"]+)"/g)].map((m) => [m[1], m[2]]),
    );
    const re = /(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*)?readonly (\w+): (?:_angular_core|i0)\.(\w+)<([^;]*)>;/g;
    for (const [, doc = '', name, kind, type] of chunk.matchAll(re)) {
      members.set(aliases.get(name) ?? name, {
        type: kind.includes('WithTransform') ? type.replace(/,[^,]*$/, '') : type,
        description: doc.replace(/^\s*\*\s?/gm, '').replace(/\s+/g, ' ').trim(),
      });
    }
    const { name, parent } = classHeader(chunk);
    // Angular's own members are plain properties, and a class can rename one it inherits.
    const properties = new Map(brainProperties.get(parent));
    for (const [, property, type] of chunk.matchAll(/^ {4}(?:get |readonly )?(\w+)(?:\(\))?: ([^;]+);/gm)) {
      properties.set(property, type.replace(/^EventEmitter<(.*)>$/, '$1'));
    }
    brainProperties.set(name, properties);
    for (const [, property, alias] of chunk.matchAll(/"(\w+)": (?:\{ "alias": )?"([^"]+)"/g)) {
      const type = properties.get(property);
      if (type && !members.has(alias) && !/Signal|EmitterRef/.test(type)) members.set(alias, { type, description: '' });
    }
    brainTypes.set(name, members);
    if (parent) brainParents.set(name, parent);
  }
}

/** Looks a member up on a Spartan class or the classes it extends. */
function brainMember(className, member) {
  for (let name = className; name; name = brainParents.get(name)) {
    const found = brainTypes.get(name)?.get(member);
    if (found) return found;
  }
  return undefined;
}

const tidyType = (type) =>
  type.replace(/\b(?:_angular_\w+|_spartan_ng_\w+|i\d+)\./g, '').replace(/\s*\|\s*undefined\b/g, '').replace(/\s+/g, ' ').replace(/^\| /, '').trim();

const sentence = (text) => {
  const trimmed = text.replace(/@internal\b/g, '').trim();
  if (!trimmed) return '';
  const first = trimmed[0].toUpperCase() + trimmed.slice(1);
  return /[.!?)]$/.test(first) ? first : `${first}.`;
};

const EXAMPLE_GROUPS = ['Variants', 'Sizes', 'States', 'In use'];
const pascal = (name) => name.replace(/(?:^|-)(\w)/g, (_match, letter) => letter.toUpperCase());

/** Commands for what an example uses and adding the item itself does not bring. */
function commandsFor(code, installed, name = '') {
  const { ui, npm } = findMissingDependencies([code], installed, uiEntries);
  const free = new Set(blockExports.values());
  const blocks = [...code.matchAll(/ from '\.\/blocks\/([\w-]+)\//g)].map((match) => match[1]).filter((block) => block !== name && free.has(block));
  const add = [...new Set([...blocks, ...ui])];
  return [add.length ? `npx arc-ng add ${add.join(' ')}` : '', npm.length ? `npm install ${npm.join(' ')}` : ''].filter(Boolean);
}

/** Every case of an item, group by group, in the order of the content file. */
function itemExamples(folder, name, examples, installed, tidy = (code) => code) {
  const wrong = examples.find((example) => !EXAMPLE_GROUPS.includes(example.group));
  if (wrong) throw new Error(`Example "${name}/${wrong.id}" needs one of these groups: ${EXAMPLE_GROUPS.join(', ')}.`);
  const files = readdirSync(join(docs, 'src', 'app', 'demos', folder, name)).filter((file) => !examples.some(({ id }) => file === `${id}.ts`));
  if (files.length) throw new Error(`Not listed in the content of "${name}": ${files.join(', ')}.`);
  return EXAMPLE_GROUPS.flatMap((group) => examples.filter((example) => example.group === group)).map((example) => {
    const source = read(docs, 'src', 'app', 'demos', folder, name, `${example.id}.ts`).trim();
    const code = tidy(source);
    return { ...example, folder, code, needs: commandsFor(code, installed, name), className: source.match(/export class (\w+)/)[1] };
  });
}

/** Which free block exports a name, so examples can import it from the installed file. */
const blockExports = new Map(
  readdirSync(join(root, 'projects', 'blocks', 'src', 'lib'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) =>
      [...read(root, 'projects', 'blocks', 'src', 'lib', name, `${name}.ts`).matchAll(/^export (?:class|interface|type|const) (\w+)/gm)].map((m) => [m[1], name]),
    ),
);

/** Block examples as they look in an app: real blocks, imported from where the CLI puts them. */
function appCode(code, proNames) {
  for (const name of proNames) {
    code = code
      .replaceAll(`'../../demo-${name}'`, `'./blocks/${name}/${name}'`)
      .replace(new RegExp(`app-demo-${name}\\b(?!-)`, 'g'), `arc-${name}`)
      .replace(new RegExp(`\\bDemo${pascal(name)}\\b`, 'g'), `Arc${pascal(name)}`);
  }
  code = code.replace(/import \{([^}]+)\} from '@arc-ng\/blocks';/g, (_match, list) => {
    const byBlock = new Map();
    for (const entry of list.split(',').map((part) => part.trim()).filter(Boolean)) {
      const block = blockExports.get(entry.replace('type ', ''));
      if (!block) throw new Error(`No free block exports "${entry}".`);
      byBlock.set(block, [...(byBlock.get(block) ?? []), entry]);
    }
    return [...byBlock].map(([block, names]) => `import { ${names.join(', ')} } from './blocks/${block}/${block}';`).join('\n');
  });
  const left = code.match(/app-demo-[\w-]+|\bDemo[A-Z]\w+/);
  if (left) throw new Error(`Example code mentions the docs-only "${left[0]}".`);
  return code;
}

/** One entry per directive or component in the source, with its own and forwarded members. */
function componentApi(files) {
  const buttonSource = read(root, 'projects', 'ui', 'src', 'lib', 'helm', 'button', 'src', 'lib', 'hlm-button.ts');
  const parts = [];
  // Some directives are defined in our own source, on top of one from a package.
  for (const { content } of files) {
    for (const chunk of content.split(/^export (?:abstract )?class /m).slice(1)) {
      const { name, parent } = classHeader(chunk);
      if (!parent) continue;
      brainParents.set(name, parent);
      brainTypes.set(name, new Map(extractApiMembers(chunk).map((m) => [m.name, { type: m.type.replace(/,\s*(?:Boolean|Number)Input$/, ''), description: m.description }])));
    }
  }
  for (const { content } of files) {
    const source = content.replaceAll('\r\n', '\n');
    const starts = [...source.matchAll(/^@(?:Component|Directive)\(/gm)].map((m) => m.index);
    starts.forEach((start, i) => {
      // Includes the class documentation above the decorator of the next part, which has no members.
      const chunk = source.slice(start, starts[i + 1] ?? source.length);
      const selector = chunk.match(/selector:\s*\n?\s*'([^']+)'/)?.[1];
      if (!selector || /Cdk\]$/.test(selector)) return;
      const members = extractApiMembers(chunk)
        .filter((m) => !m.name.startsWith('_') && !m.description.includes('@internal'))
        .map((m) => {
          const variant = m.type.match(/^\w+\['(\w+)'\]/)?.[1];
          return {
            ...m,
            type: tidyType(
              (variant && (variantNames(source, variant) ?? variantNames(buttonSource, variant))) || m.type.replace(/,\s*(?:Boolean|Number)Input$/, ''),
            ),
            defaultValue: /^this\.|\$\{/.test(m.defaultValue ?? '') || m.defaultValue === 'undefined' ? undefined : m.defaultValue,
            description: sentence(m.description || COMMON_INPUTS[m.name] || ''),
          };
        });
      const hostAt = chunk.indexOf('hostDirectives: [');
      const host = hostAt < 0 ? '' : balanced(chunk, hostAt + 'hostDirectives: '.length, '[', ']');
      for (const [, directive, rest] of host.matchAll(/directive: (\w+),([\s\S]*?)(?=directive: |$)/g)) {
        for (const kind of ['input', 'output']) {
          const listAt = rest.indexOf(`${kind}s: [`);
          if (listAt < 0) continue;
          for (const entry of quoted(balanced(rest, listAt + kind.length + 3, '[', ']'))) {
            const [inner, name = inner] = entry.split(/:\s*/);
            const known = brainMember(directive, inner) ?? brainMember(directive, inner.replace(/Change$/, ''));
            if (members.some((m) => m.name === name)) continue;
            members.push({
              name,
              kind,
              required: false,
              type: tidyType(known?.type ?? (directive === 'HlmButton' && variantNames(buttonSource, name)) ?? (name === 'disabled' || name === 'checked' ? 'boolean' : '')),
              description: sentence((!inner.endsWith('Change') && known?.description) || COMMON_INPUTS[name] || (kind === 'output' && name.endsWith('Change') ? `Emitted when ${name.slice(0, -6)} changes.` : '')),
            });
          }
        }
      }
      parts.push({ selector: selector.replace(/,(?=\S)/g, ', '), members });
    });
  }
  return parts;
}

/* ---------- Markdown ---------- */

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function inlineHtml(text) {
  return text
    .split(/(`[^`]+`)/)
    .map((part) =>
      part.startsWith('`') && part.length > 1
        ? `<code>${escapeHtml(part.slice(1, -1))}</code>`
        : escapeHtml(part)
            .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label, href) =>
              // Other sites and plain files open beside the page.
              /^https?:|\.(?:md|txt)$/.test(href) ? `<a href="${href}" target="_blank" rel="noopener">${label}</a>` : `<a href="${href}">${label}</a>`,
            ),
    )
    .join('')
    // Last, because bold text can hold code.
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

/** A second "Added" on a page gets the id "added-2". */
function uniqueId(id, used) {
  used.set(id, (used.get(id) ?? 0) + 1);
  return used.get(id) > 1 ? `${id}-${used.get(id)}` : id;
}

const slugify = (text) => text.toLowerCase().replace(/[^\w\s.-]/g, '').trim().replace(/[\s.]+/g, '-');

/** The small part of Markdown our own pages use. Returns sections the app renders one by one. */
function parsePage(markdown) {
  const lines = markdown.split('\n');
  const title = lines.shift().replace(/^# /, '');
  const page = { title, description: '', sections: [] };
  const ids = new Map();
  let html = '';
  const flush = () => {
    if (html) page.sections.push({ kind: 'html', html });
    html = '';
  };
  while (lines.length) {
    const line = lines.shift();
    if (!line.trim()) continue;
    if (line.startsWith('> ')) page.description = line.slice(2);
    else if (line.startsWith('```')) {
      const code = [];
      while (lines.length && !lines[0].startsWith('```')) code.push(lines.shift());
      lines.shift();
      flush();
      page.sections.push({ kind: 'code', language: line.slice(3) || 'text', code: code.join('\n') });
    } else if (/^#{2,3} /.test(line)) {
      flush();
      const level = line.indexOf(' ');
      const text = line.slice(level + 1);
      page.sections.push({ kind: `h${level}`, id: uniqueId(slugify(text), ids), text });
    } else if (line.startsWith('- ')) {
      const items = [line];
      while (lines[0]?.startsWith('- ')) items.push(lines.shift());
      html += `<ul>${items.map((item) => `<li>${inlineHtml(item.slice(2))}</li>`).join('')}</ul>`;
    } else if (line.startsWith('|')) {
      const rows = [line];
      while (lines[0]?.startsWith('|')) rows.push(lines.shift());
      const cells = (row) => row.slice(1, -1).split('|').map((cell) => inlineHtml(cell.trim()));
      const [head, , ...body] = rows;
      html += `<table><thead><tr>${cells(head).map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${body.map((row) => `<tr>${cells(row).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    } else {
      const text = [line];
      while (lines[0]?.trim() && !/^(#|- |\||```|> )/.test(lines[0])) text.push(lines.shift());
      html += `<p>${inlineHtml(text.join(' '))}</p>`;
    }
  }
  flush();
  return page;
}

const cell = (text) => String(text).replaceAll('|', '\\|');

function apiMarkdown(members) {
  return [
    '| Name | Kind | Type | Default | Description |',
    '|---|---|---|---|---|',
    ...members.map((m) => {
      const fallback = m.required ? 'required' : m.defaultValue ? `\`${cell(m.defaultValue)}\`` : '';
      return `| \`${m.name}\` | ${m.kind} | ${m.type ? `\`${cell(m.type)}\`` : ''} | ${fallback} | ${cell(m.description)} |`;
    }),
  ].join('\n');
}

const listMarkdown = (items) => items.map((item) => `- ${item}`).join('\n');

/** The CLI accepts no key while it has no product to check keys for. */
const PRO_ON_SALE = !/LICENSE_PRODUCT_IDS: readonly number\[\] = \[\]/.test(read(root, 'projects', 'cli', 'src', 'license.ts'));

function itemMarkdown(item, detail, items, cases = []) {
  const kind = item.kind === 'block' ? 'blocks' : 'components';
  const parts = [`# ${item.title}`, detail.description];
  if (item.tier === 'pro') parts.push(PRO_ON_SALE ? 'This is a Pro block. Adding it needs a licence key.' : 'This is a Pro block. Pro is not on sale yet, so it cannot be added now.');
  if (item.tier === 'free' || PRO_ON_SALE) parts.push('## Install', `\`\`\`bash\nnpx arc-ng add ${item.name}\n\`\`\``);
  const needs = (commands) => (commands.length ? [`Also needs ${commands.map((command) => `\`${command}\``).join(' and ')}.`] : []);
  if (detail.usage) {
    parts.push('## Usage');
    if (item.kind === 'component') parts.push('Import from `src/app/ui` instead of `@arc-ng/ui`.');
    parts.push(...needs(detail.usageNeeds), `\`\`\`${detail.usageLanguage}\n${detail.usage}\n\`\`\``);
  }
  if (cases.length) parts.push('## Examples');
  if (cases.length && item.kind === 'block') parts.push('The code is for a file in `src/app`, next to the `blocks` folder. Import from `src/app/ui` instead of `@arc-ng/ui`.');
  for (const { title, text, code, needs: commands } of cases) parts.push(`### ${title}`, text, ...needs(commands), `\`\`\`ts\n${code}\n\`\`\``);
  parts.push('## Inputs and outputs');
  for (const part of detail.api.filter((p) => p.members.length)) {
    if (part.selector) parts.push(`### \`${part.selector}\``);
    parts.push(apiMarkdown(part.members));
  }
  const plain = detail.api.filter((p) => !p.members.length).map((p) => `\`${p.selector}\``);
  if (plain.length) parts.push(`No inputs or outputs: ${plain.join(', ')}.`);
  if (detail.keyboard.length) {
    parts.push('## Keyboard', ['| Key | Action |', '|---|---|', ...detail.keyboard.map(([k, a]) => `| ${k} | ${a} |`)].join('\n'));
  }
  parts.push('## Accessibility', listMarkdown(detail.accessibility));
  const uses = [...detail.dependencies.ui.map((name) => `\`${name}\``), ...detail.dependencies.npm.map((name) => `\`${name}\` (npm)`)];
  if (uses.length) parts.push('## Also installs', listMarkdown(uses));
  parts.push('## Related', listMarkdown(detail.related.map((name) => `[${items.get(name).title}](/${kind}/${name}.md)`)));
  return `${parts.join('\n\n')}\n`;
}

/* ---------- Collect ---------- */

const registry = join(root, 'registry', 'public');
const index = readJson(registry, 'index.json');
const proMeta = readJson(root, 'projects', 'registry', 'src', 'public-pro-metadata.json');
const componentText = readJson(docs, 'content', 'components.json');
const blockText = readJson(docs, 'content', 'blocks.json');

const uiEntries = index.ui.map(({ name }) => readJson(registry, 'ui', `${name}.json`));
const items = [];
const details = new Map();
const examples = new Map();

for (const [name, text] of Object.entries(componentText)) {
  const entry = readJson(registry, 'ui', `${name}.json`);
  items.push({ kind: 'component', name, title: text.title, category: text.category, summary: text.description, tier: 'free' });
  const installed = { ui: [name], npm: [] };
  const usage = read(docs, 'src', 'app', 'demos', 'ui', `${name}.ts`).trim();
  examples.set(name, itemExamples('ui', name, text.examples, installed));
  details.set(name, {
    description: text.description,
    usage,
    usageNeeds: commandsFor(usage, installed),
    usageLanguage: 'ts',
    api: componentApi(entry.files),
    keyboard: text.keyboard,
    accessibility: text.accessibility,
    related: text.related,
    dependencies: { ui: entry.uiDependencies.filter((dep) => dep !== 'utils'), npm: entry.npmDependencies },
    files: entry.files.map(({ path, content }) => ({ path, content })),
  });
}

const proNames = index.blocks.filter((block) => block.tier === 'pro').map((block) => block.name);
for (const [name, text] of Object.entries(blockText)) {
  const meta = index.blocks.find((block) => block.name === name);
  if (!meta) throw new Error(`content/blocks.json describes "${name}", which is not in the registry.`);
  const source = meta.tier === 'free' ? readJson(registry, `${name}.json`) : proMeta.blocks.find((block) => block.name === name);
  items.push({ kind: 'block', name, title: text.title, category: text.category, summary: text.summary, tier: meta.tier });
  examples.set(name, itemExamples('blocks', name, text.examples, meta.dependencies, (code) => appCode(code, proNames)));
  details.set(name, {
    description: meta.description,
    usage: source.example,
    usageNeeds: [],
    usageLanguage: 'html',
    api: [{ selector: '', members: source.api.map(({ name: n, kind, required, type, defaultValue, description }) => ({ name: n, kind, required, type, defaultValue, description })) }],
    keyboard: text.keyboard,
    accessibility: text.accessibility,
    related: text.related,
    dependencies: { ui: meta.dependencies.ui.filter((dep) => dep !== 'utils'), npm: meta.dependencies.npm },
    files: meta.tier === 'free' ? source.files.map(({ path, content }) => ({ path, content })) : [],
  });
}

const missing = [
  ...index.ui.map((entry) => entry.name).filter((name) => name !== 'utils' && !componentText[name]),
  ...index.blocks.map((block) => block.name).filter((name) => !blockText[name]),
];
if (missing.length) throw new Error(`Add these to projects/docs/content: ${missing.join(', ')}.`);
const itemsByName = new Map(items.map((item) => [item.name, item]));
for (const [name, detail] of details) {
  for (const related of detail.related) {
    if (itemsByName.get(related)?.kind !== itemsByName.get(name).kind) throw new Error(`"${name}" is related to unknown "${related}".`);
  }
}

const templates = index.templates.map(({ name, title, description, blocks, wiring }) => ({ name, title, description, blocks, wiring }));

const pagesDir = join(docs, 'content', 'pages');
const pageSources = new Map(readdirSync(pagesDir).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), read(pagesDir, f)]));
const mit = read(root, 'projects', 'ui', 'LICENSE').trim().replace(/^MIT License\s*/i, '');
pageSources.set('licence', pageSources.get('licence').replace('{{MIT}}', () => mit));
pageSources.set(
  'changelog',
  read(root, 'CHANGELOG.md')
    .replace(/^# .*\n[\s\S]*?(?=^## )/m, '# Changelog\n> What changed in each version.\n\n')
    .replace('## [Unreleased]', '## Next version')
    .replace(/^## \[([^\]]+)\] - (\S+)/gm, '## $1 ($2)'),
);

/* ---------- Design system ---------- */

const foundations = readJson(docs, 'content', 'foundations.json');
const designTokens = readTokens(read(root, 'projects', 'ui', 'src', 'styles', 'tokens.css'));
const THEMES = ['light', 'dark'];
const COLOR_SECTIONS = {
  surfaces: 'Surfaces',
  text: 'Text',
  lines: 'Lines',
  current: 'What is current',
  ai: 'AI',
  brand: 'Brand',
  status: 'Status',
  charts: 'Charts',
};
const documented = new Set([...foundations.aliases, ...foundations.colors.flatMap((group) => group.tokens.map((token) => token.name))]);
const undocumented = Object.keys(designTokens.theme)
  .filter((name) => name.startsWith('color-'))
  .map((name) => name.slice(6))
  .filter((name) => !documented.has(name));
if (undocumented.length) throw new Error(`Add these colours to projects/docs/content/foundations.json: ${undocumented.join(', ')}.`);

const colorGroups = foundations.colors.map(({ id, tokens }) => ({
  id,
  title: COLOR_SECTIONS[id],
  tokens: tokens.map(({ name, use, on }) => {
    const value = (theme) => resolveToken(designTokens[theme], name);
    const lowest = (theme) => {
      const ratio = Math.min(...on.map((surface) => contrast(value(theme), resolveToken(designTokens[theme], surface))));
      // Rounded down, so the page never promises more than there is.
      return (Math.floor(ratio * 10) / 10).toFixed(1);
    };
    return {
      name,
      use,
      ...Object.fromEntries(THEMES.map((theme) => [theme, describeColor(value(theme))])),
      ...(on && { contrast: Object.fromEntries(THEMES.map((theme) => [theme, lowest(theme)])) }),
    };
  }),
}));

const tokenPixels = (value) => {
  const { radius } = designTokens.light;
  const px = (length) => parseFloat(length) * (length.endsWith('rem') ? 16 : 1);
  const offset = /^calc\(var\(--radius\) ([+-]) (\d+)px\)$/.exec(value);
  if (offset) return px(radius) + Number(offset[1] + offset[2]);
  return px(value === 'var(--radius)' ? radius : value);
};
const radii = ['sm', 'md', 'lg', 'xl'].map((name) => ({ name, px: tokenPixels(designTokens.theme[`radius-${name}`]) }));
const durations = ['fast', 'base', 'slow', 'spring'].map((name) => ({ name, ms: parseFloat(designTokens.light[`duration-${name}`]) }));
const typeSizes = ['title', 'figure', 'display'].map((name) => ({
  name,
  px: tokenPixels(designTokens.theme[`text-${name}`]),
  tracking: designTokens.theme[`text-${name}--letter-spacing`],
}));

const FOUNDATIONS_MARKDOWN = `# Design system
> The colours, type, spacing and motion that every component and block is made of.

Every value is a CSS variable in your tokens file. Set a variable to change it everywhere. The file has no rules for elements, so it does not change the rest of your app.

${colorGroups
  .map(
    ({ title, tokens }) => `## ${title}

| Token | Use | Light | Dark | Lowest contrast |
|---|---|---|---|---|
${tokens
  .map((t) => `| \`--${t.name}\` | ${t.use} | ${t.light} | ${t.dark} | ${t.contrast ? `${t.contrast.light}:1 light, ${t.contrast.dark}:1 dark` : ''} |`)
  .join('\n')}`,
  )
  .join('\n\n')}

## Type

| Class | Size | Use |
|---|---|---|
| \`text-xs\` | 12px | Axis labels and timestamps |
| \`text-sm\` | 14px | Interface |
| \`text-base\` | 16px | Reading |
| \`text-title\` | ${typeSizes[0].px}px | Titles |
| \`text-figure\` | ${typeSizes[1].px}px | Key figures |
| \`text-display\` | ${typeSizes[2].px}px | Page headings |

Weights are \`font-normal\`, \`font-medium\` and \`font-semibold\`. Commands, versions and code use \`font-mono\`.

## Spacing

4, 8, 12, 16, 20, 24, 32, 48 and 64px. Controls are 32 or 36px high, and at least 44px on touch screens.

## Radius

${listMarkdown(radii.map(({ name, px }) => `\`rounded-${name}\`: ${px}px`))}

Change \`--radius\` to change all four.

## Edges and depth

- Every surface has a 1px \`border-border\` line.
- \`shadow-panel\` adds a light line along the top of a panel in dark mode.
- Only things that float have a shadow: \`shadow-popover\` for menus and \`shadow-dialog\` for dialogs.

## Motion

${listMarkdown(durations.map(({ name, ms }) => `\`duration-(--duration-${name})\`: ${ms}ms`))}

Use them with \`ease-standard\` or \`ease-spring\`, only where something changed. When someone asks for reduced motion, all four drop to almost zero.
`;

/* ---------- Write ---------- */

for (const dir of [outDir, publicDir]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}
mkdirSync(join(publicDir, 'fonts'));
for (const font of ['hanken-grotesk', 'jetbrains-mono']) {
  const file = `${font}-latin-wght-normal.woff2`;
  copyFileSync(join(root, 'node_modules', '@fontsource-variable', font, 'files', file), join(publicDir, 'fonts', file));
}
const HEADER = '// Generated by scripts/build-docs-content.mjs. Do not edit.\n';
const writeModule = (file, body) => {
  mkdirSync(dirname(join(outDir, file)), { recursive: true });
  writeFileSync(join(outDir, file), `${HEADER}${body}`, 'utf8');
};
const writePublic = (path, body) => {
  mkdirSync(dirname(join(publicDir, path)), { recursive: true });
  writeFileSync(join(publicDir, path), body, 'utf8');
};
const loader = (name, type, dir, keys) =>
  `export async function ${name}(name: string): Promise<${type} | null> {\n  switch (name) {\n${keys.map((key) => `    case '${key}':\n      return (await import('./${dir}/${key}')).default;`).join('\n')}\n    default:\n      return null;\n  }\n}\n`;

writeModule(
  'catalog.ts',
  `import type { SiteItem, SiteTemplate } from '../../site-content';\n\nexport const SITE_ITEMS: readonly SiteItem[] = ${JSON.stringify(items, null, 2)};\n\nexport const SITE_TEMPLATES: readonly SiteTemplate[] = ${JSON.stringify(templates, null, 2)};\n`,
);
for (const [name, detail] of details) {
  writeModule(`details/${name}.ts`, `import type { ItemDetail } from '../../../site-content';\n\nconst detail: ItemDetail = ${JSON.stringify(detail, null, 2)};\nexport default detail;\n`);
}
for (const [name, source] of pageSources) {
  writeModule(`pages/${name}.ts`, `import type { SitePage } from '../../../site-content';\n\nconst page: SitePage = ${JSON.stringify(parsePage(source), null, 2)};\nexport default page;\n`);
}
writeModule(
  'loaders.ts',
  `import type { ItemDetail, ItemExample, SitePage } from '../../site-content';\n\n${loader('loadItemDetail', 'ItemDetail', 'details', [...details.keys()])}\n${loader('loadSitePage', 'SitePage', 'pages', [...pageSources.keys()])}\n${loader('loadExamples', 'readonly ItemExample[]', 'examples', [...examples.keys()]).replace('[]> | null', '[]').replace('| null>', '>').replace('return null', 'return []')}`,
);

for (const [name, cases] of examples) {
  writeModule(
    `examples/${name}.ts`,
    `import type { ItemExample } from '../../../site-content';\n${cases.map((c) => `import { ${c.className} } from '../../../demos/${c.folder}/${name}/${c.id}';\n`).join('')}\nconst examples: readonly ItemExample[] = [\n${cases
      .map((c) => `  { id: '${c.id}', title: ${JSON.stringify(c.title)}, text: ${JSON.stringify(c.text)}, group: '${c.group}', component: ${c.className}, code: ${JSON.stringify(c.code)}, needs: ${JSON.stringify(c.needs)} },\n`)
      .join('')}];\nexport default examples;\n`,
  );
}

writeModule(
  'foundations.ts',
  `import type { ColorGroup } from '../../site-content';\n\nexport const COLOR_GROUPS: readonly ColorGroup[] = ${JSON.stringify(colorGroups, null, 2)};\nexport const RADII = ${JSON.stringify(radii)} as const;\nexport const DURATIONS = ${JSON.stringify(durations)} as const;\nexport const TYPE_SIZES = ${JSON.stringify(typeSizes)} as const;\n`,
);
writePublic('docs/foundations.md', FOUNDATIONS_MARKDOWN);

for (const item of items) {
  writePublic(`${item.kind}s/${item.name}.md`, itemMarkdown(item, details.get(item.name), itemsByName, examples.get(item.name)));
}
for (const template of templates) {
  writePublic(
    `templates/${template.name}.md`,
    `# ${template.title}\n\n${template.description}\n\nThis is a Pro template.\n\n## Blocks\n\n${listMarkdown(template.blocks.map((name) => `[${itemsByName.get(name).title}](/blocks/${name}.md)`))}\n\n## How it fits together\n\n${template.wiring}\n`,
  );
}
const PAGE_PATHS = { ai: 'docs/ai' };
for (const [name, source] of pageSources) writePublic(`${PAGE_PATHS[name] ?? name}.md`, `${source.trim()}\n`);

const count = (kind, tier) => items.filter((item) => item.kind === kind && (!tier || item.tier === tier)).length;
const links = (list, kind) =>
  listMarkdown(list.map((item) => `[${item.title}](/${kind}/${item.name}.md): ${item.summary ?? item.description}${item.tier === 'pro' || kind === 'templates' ? ' (Pro)' : ''}`));
const byCategory = (kind) => {
  const group = items.filter((item) => item.kind === kind);
  return [...new Set(group.map((item) => item.category))]
    .map((category) => `### ${category}\n\n${links(group.filter((item) => item.category === category), `${kind}s`)}`)
    .join('\n\n');
};
writePublic(
  'llms.txt',
  `# Arc-NG

> An Angular 22 UI library for web apps that AI agents can build with: ${count('component')} free components, ${count('block')} blocks (${count('block', 'free')} free, ${count('block', 'pro')} Pro) and ${templates.length} Pro templates. Signals, Tailwind CSS 4, light and dark mode.

## Start

- [Installation](/docs.md): set up an app, add pieces, update them, change the look
- [Design system](/docs/foundations.md): colours, type, spacing, radius, depth and motion
- [AI docs](/docs/ai.md): connect the MCP server in Claude Code, Cursor and VS Code
- [Licensing](/licensing.md): what is free and what needs a licence

## Components

${byCategory('component')}

## Blocks

${byCategory('block')}

## Templates

${links(templates, 'templates')}

## Optional

- [Changelog](/changelog.md): what changed in each version
- [Roadmap](/roadmap.md): what is planned next
`,
);

console.log(`Docs content: ${items.length} items, ${templates.length} templates, ${pageSources.size} pages.`);
