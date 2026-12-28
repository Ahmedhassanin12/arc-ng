import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { ArabicText } from './arabic-text';
import { toArabic } from './translate';
import { ARABIC_WORDS } from './words';

const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

describe('Arabic sample text', () => {
  it('has one translation per text, with the same numbers and months', () => {
    const lines = ARABIC_WORDS.trim().split('\n');
    const seen = new Set<string>();
    for (const line of lines) {
      const parts = line.split('|');
      expect(parts.length, line).toBe(2);
      expect(seen.has(parts[0]), `twice: ${parts[0]}`).toBe(false);
      seen.add(parts[0]);
      const months = (text: string) => text.split('~').length;
      if (!/\{\d\}/.test(parts[1])) expect(months(parts[1]), line).toBe(months(parts[0]));
    }
  });

  it('puts numbers and months where Arabic needs them', () => {
    expect(toArabic('Save changes')).toBe('حفظ التغييرات');
    expect(toArabic('28 more seats on the Business plan.')).toBe('28 مقعدًا إضافيًا في باقة الأعمال.');
    expect(toArabic('Invoice INV-2041')).toBe('الفاتورة \u2066INV-2041\u2069');
    // The full stop belongs to the sentence, not to the time.
    expect(toArabic('Every Monday at 09:00.')).toBe('كل يوم اثنين الساعة \u206609:00\u2069.');
    expect(toArabic('Remove pricing-2027.pdf')).toBe('إزالة pricing-2027.pdf');
    expect(toArabic('Dec 21, 2026')).toBe('21 ديسمبر 2026');
    expect(toArabic('Actions for Maya Patel')).toBe('إجراءات مايا باتيل');
    expect(toArabic('30 Nov: Web $480, Mobile $120')).toBe('30 نوفمبر: الويب \u2066$480\u2069، الجوال \u2066$120\u2069');
    expect(toArabic('Fri Dec 4 2026')).toBe('الجمعة 4 ديسمبر 2026');
    expect(toArabic('Design, Support')).toBe('التصميم، الدعم');
    // Never half a sentence.
    expect(toArabic('Design, and something unknown')).toBeNull();
    expect(toArabic('maya@northstar.example')).toBeNull();
    expect(toArabic('$48,210')).toBeNull();
  });

  describe('on a page', () => {
    const area = document.createElement('div');
    afterEach(() => area.remove());

    it('follows the direction and later changes, and leaves the rest of the page alone', async () => {
      area.innerHTML = '<p>Customers</p><div class="site-preview" dir="ltr"><button aria-label="Next page"> Settings </button><code>Settings</code></div>';
      document.body.append(area);
      const preview = area.querySelector<HTMLElement>('.site-preview')!;
      const button = area.querySelector('button')!;
      await TestBed.inject(ArabicText).start();
      expect(button.textContent).toBe(' Settings ');

      preview.dir = 'rtl';
      await settle();
      expect(preview.lang).toBe('ar');
      expect(button.textContent).toBe(' الإعدادات ');
      expect(button.getAttribute('aria-label')).toBe('الصفحة التالية');
      expect(area.querySelector('code')!.textContent).toBe('Settings');
      expect(area.querySelector('p')!.textContent).toBe('Customers');

      (button.firstChild as Text).data = 'Invoices';
      await settle();
      expect(button.textContent).toBe('الفواتير');

      preview.dir = 'ltr';
      await settle();
      expect(preview.hasAttribute('lang')).toBe(false);
      expect(button.textContent).toBe('Invoices');
      expect(button.getAttribute('aria-label')).toBe('Next page');
    });
  });
});
