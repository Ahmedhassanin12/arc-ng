/**
 * Lemon Squeezy product IDs that unlock Arc-NG Pro. Set them before Pro goes on sale.
 *
 * The license API confirms keys from every shop that uses Lemon Squeezy, so a key only
 * counts when it was sold for one of these products. While the list is empty, no key is accepted.
 *
 * `projects/cli/src/license.ts` and `projects/mcp/src/license.ts` must stay identical. A test checks this.
 */
export const LICENSE_PRODUCT_IDS: readonly number[] = [];

export interface LicenseCheck {
  readonly valid: boolean;
  readonly error?: string;
}

interface LicenseResponse {
  readonly valid?: boolean;
  readonly error?: string | null;
  readonly meta?: { readonly product_id?: number };
}

export async function validateLicenseKey(licenseKey: string): Promise<LicenseCheck> {
  if (LICENSE_PRODUCT_IDS.length === 0) {
    return { valid: false, error: 'Arc-NG Pro is not on sale yet, so license keys cannot be checked.' };
  }
  try {
    const response = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ license_key: licenseKey }).toString(),
    });
    const data = (await response.json()) as LicenseResponse;
    if (!response.ok || !data.valid) {
      return { valid: false, error: data.error ?? `License validation failed (HTTP ${response.status}).` };
    }
    const productId = data.meta?.product_id;
    if (productId === undefined || !LICENSE_PRODUCT_IDS.includes(productId)) {
      return { valid: false, error: 'This key belongs to another product. Use the key from your Arc-NG Pro order.' };
    }
    return { valid: true };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Unable to reach Lemon Squeezy license API.',
    };
  }
}
