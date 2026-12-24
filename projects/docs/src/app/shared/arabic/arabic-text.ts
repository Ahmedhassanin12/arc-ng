import { DOCUMENT, Injectable, inject } from '@angular/core';

/** Previews, and the menus and dialogs they open outside themselves. */
const AREA = '.cdk-overlay-container > *, .site-preview, .site-scene';
const ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt'] as const;

/** Keeps the English beside the Arabic, so both directions can be shown again. */
interface Swapped {
  readonly english: string;
  readonly arabic: string;
}

/** Text nodes carry their English, so code outside the frame can still find a menu item by name. */
type SampleText = Text & { arcEnglish?: string };

/**
 * Shows the sample text of right-to-left previews in Arabic. It works on the finished page, so the
 * examples and their code stay free of it. In your own app you pass translated text to the inputs.
 */
@Injectable({ providedIn: 'root' })
export class ArabicText {
  private readonly document = inject(DOCUMENT);
  private readonly texts = new WeakMap<Text, Swapped>();
  private readonly attributes = new WeakMap<Element, Map<string, Swapped>>();
  private started = false;

  /** Starts to follow the previews of this page. The words load the first time only. */
  async start(): Promise<void> {
    if (this.started || typeof MutationObserver === 'undefined') return;
    this.started = true;
    const { toArabic } = await import('./translate');
    const page = this.document.documentElement;
    const update = (root: Node) => this.update(root, toArabic);
    const watch = () =>
      observer.observe(page, { subtree: true, childList: true, characterData: true, attributeFilter: ['dir', ...ATTRIBUTES] });
    const observer = new MutationObserver((changes) => {
      const roots = new Set<Node>();
      for (const change of changes) {
        if (change.type === 'childList') change.addedNodes.forEach((node) => roots.add(node));
        else roots.add(change.target);
      }
      // Our own changes are not news.
      observer.disconnect();
      roots.forEach((root) => root.isConnected && update(root));
      watch();
    });
    update(page);
    watch();
  }

  private update(root: Node, toArabic: (text: string) => string | null): void {
    const { SHOW_ELEMENT, SHOW_TEXT } = NodeFilter;
    const walker = this.document.createTreeWalker(root, SHOW_ELEMENT | SHOW_TEXT);
    for (let node: Node | null = root; node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) this.updateText(node as SampleText, toArabic);
      else if (node.nodeType === Node.ELEMENT_NODE) this.updateElement(node as Element, toArabic);
    }
  }

  private updateText(node: SampleText, toArabic: (text: string) => string | null): void {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style, pre, code')) return;
    const next = this.swap(node.data, this.texts.get(node), this.isArabic(parent), toArabic);
    if (next === undefined) return;
    if (next) {
      this.texts.set(node, next);
      node.arcEnglish = next.english;
      node.data = next.arabic;
    } else {
      node.data = this.texts.get(node)?.english ?? node.data;
      node.arcEnglish = undefined;
      this.texts.delete(node);
    }
  }

  private updateElement(element: Element, toArabic: (text: string) => string | null): void {
    const arabic = this.isArabic(element);
    if (element.matches(AREA)) {
      // The language picks the font and tells screen readers how to read it.
      if (arabic) element.setAttribute('lang', 'ar');
      else if (element.getAttribute('lang') === 'ar') {
        if (element === this.document.documentElement) element.setAttribute('lang', 'en');
        else element.removeAttribute('lang');
      }
    }
    for (const name of ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (value === null) continue;
      const saved = this.attributes.get(element) ?? new Map<string, Swapped>();
      const next = this.swap(value, saved.get(name), arabic, toArabic);
      if (next === undefined) continue;
      if (next) {
        saved.set(name, next);
        this.attributes.set(element, saved);
        element.setAttribute(name, next.arabic);
      } else {
        element.setAttribute(name, saved.get(name)?.english ?? value);
        saved.delete(name);
      }
    }
  }

  /** The new pair to show, null to go back to English, or undefined when nothing changes. */
  private swap(
    current: string,
    saved: Swapped | undefined,
    arabic: boolean,
    toArabic: (text: string) => string | null,
  ): Swapped | null | undefined {
    const untouched = saved?.arabic === current;
    if (!arabic) return untouched ? null : undefined;
    if (untouched) return undefined;
    const translated = toArabic(current);
    if (!translated) return undefined;
    // Spaces around the text separate it from its neighbours.
    const [before] = current.match(/^\s*/) ?? [''];
    const [after] = current.match(/\s*$/) ?? [''];
    return { english: current, arabic: before + translated + after };
  }

  private isArabic(element: Element): boolean {
    return element.closest(AREA)?.getAttribute('dir') === 'rtl';
  }
}
