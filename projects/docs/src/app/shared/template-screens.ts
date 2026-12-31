/** Screens of each template, named like the items of its sidebar. The first one opens by default. */
export const TEMPLATE_SCREENS: Readonly<Record<string, readonly string[]>> = {
  'saas-admin': ['Overview', 'Customers', 'Team', 'Plan and usage', 'Settings'],
  analytics: ['Overview', 'Channels', 'Ask Pulse', 'Exports'],
  crm: ['Pipeline', 'Deals', 'New deal', 'Sales team'],
  'ai-workspace': ['Assistant', 'Agent runs', 'Approvals', 'Overview'],
};

const waiting = new WeakMap<HTMLIFrameElement, ReturnType<typeof setTimeout>>();

/** Opens a screen of a template in a frame. Tries again until the app in the frame has started. */
export function openScreen(frame: HTMLIFrameElement, screen: string, tries = 60): void {
  // Only the latest choice counts.
  clearTimeout(waiting.get(frame));
  const items = frame.contentDocument?.querySelectorAll<HTMLButtonElement>('nav[aria-label="Sidebar navigation"] button');
  const item = Array.from(items ?? []).find((button) => {
    const label = button.querySelector('span');
    // In Arabic, the text keeps its English name beside it.
    const text = label?.firstChild as (ChildNode & { arcEnglish?: string }) | null | undefined;
    return (text?.arcEnglish ?? label?.textContent)?.trim() === screen;
  });
  if (item?.getAttribute('aria-current') === 'page') return;
  item?.click();
  if (tries > 0) waiting.set(frame, setTimeout(() => openScreen(frame, screen, tries - 1), 100));
}
