# Installation
> Add Arc-NG to an Angular app, one piece at a time. The code is copied into your project, so you can change anything.

## What you need
- Angular 22 or later
- Tailwind CSS 4
- Node.js 22.22.3 or later in version 22, 24.15 or later in version 24, or 26 and later

## Set up your app
Run this once in the folder with your `angular.json`. It adds the design tokens and installs the npm packages Arc-NG needs, with npm, pnpm, Yarn or Bun, whichever your project uses.

```bash
npx arc-ng init
```

A new app with an empty stylesheet also gets page styles in `arc-base.css`: the background, text colour and fonts. To add them to an app that already has styles, run this.

```bash
npx arc-ng init --base
```

The tokens only define names, so nothing changes in an app without Tailwind. In an app that already uses Tailwind, check three things:

- `rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-xl` follow the Arc-NG corner size, which is a little rounder.
- `container` is centred and has space at the sides.
- `dark:` classes follow the `dark` class on the page, not the setting of the system.

## Add a component or block
Use the name shown on its page. Everything it depends on is added too.

```bash
npx arc-ng add dialog
```

```bash
npx arc-ng add stats-overview
```

Import components from `src/app/ui`. The examples on this website say `@arc-ng/ui` in that place. An example can also use other components, and then it names the command that adds them.

Components go to `src/app/ui` and blocks to `src/app/blocks`. A file that already exists and differs is kept, and the command lists it. Pass `--overwrite` to replace it.

## Use in a form
Every form control works with the three kinds of Angular forms: input, textarea, checkbox, switch, radio group, select, slider, segmented control and date picker. Put each one in a `field`, which connects the label and shows the error at the right moment.

```html
<hlm-field>
  <label hlmFieldLabel>Email</label>
  <input hlmInput type="email" formControlName="email" />
  <hlm-field-error>Enter your email address</hlm-field-error>
</hlm-field>
```

- **Reactive forms:** set `formControlName` or `[formControl]`. Call `form.markAllAsTouched()` when the form is sent, so that fields nobody has used show their error too. The other two do this for you.
- **`ngModel`:** set `name` and `[(ngModel)]`.
- **Signal forms:** set `[formField]`.

The [field](/components/field) page has a complete form of each kind.

## Build a chat
Add the conversation and the field to write in.

```bash
npx arc-ng add message-list prompt-input
```

Then copy [the complete chat](/blocks/message-list#complete-chat). It works right away with pretend replies. To connect your own AI, change one function, `reply`. This one reads plain text from your server as it arrives:

```ts
async function* reply(messages: readonly ListMessage[], signal: AbortSignal): AsyncGenerator<ReplyPart> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: messages.map(({ role, text }) => ({ role, content: text })) }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error(`The server answered with ${response.status}.`);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) yield { text: part.value };
}
```

- **Keep your AI key on your server.** Everyone can read what is in the browser.
- **Do not trust a reply.** Angular removes scripts from `[innerHTML]`, so never use `bypassSecurityTrustHtml` for one. Pictures and links stay. If your chat knows private data, turn pictures off in your Markdown library, because the address of a picture can carry that data to someone else.

## Get updates
`update` refreshes the files you have not edited. It keeps the ones you have, and lists those that have a newer version. To take the new version of one, delete it and run `update` again. Add `--dry-run` to see what would change.

```bash
npx arc-ng@latest update
```

Commit `arc-ng.lock.json`, so the whole team gets the same result.

## Fonts
The design uses Hanken Grotesk and JetBrains Mono. The CLI does not install them. Without them, your visitors see their system font.

```bash
npm install @fontsource-variable/hanken-grotesk @fontsource-variable/jetbrains-mono
```

```css
@import "@fontsource-variable/hanken-grotesk";
@import "@fontsource-variable/jetbrains-mono";
```

## Change the look
Colours, radius, shadows and motion are CSS variables in your tokens file. The quickest way is [Make it yours](/themes): enter your brand colour and copy the CSS.

To do it by hand, change three of them:

```css
:root {
  --primary: oklch(0.45 0.16 265);
  --primary-hover: oklch(0.39 0.16 265);
  --primary-foreground: oklch(0.985 0 0);
}
```

Set the same three inside `.dark`. Check that text on `--primary` has a contrast of at least 4.5:1 in both.

Your values win, because the tokens are in a CSS layer. Put yours outside `@layer`: inside `@layer base` they lose. The [design system](/docs/foundations) page shows every token.

## Dark mode
Add the `dark` class to the `<html>` element. Menus and dialogs open outside your app's own element, so the class must be there and not further in.

```ts
document.documentElement.classList.toggle('dark', isDark);
```

An Angular service starts too late for the first paint. A refresh then shows the page in light mode for a moment, before it turns dark. To avoid that, set the class in the `<head>` of `index.html` as well, before your styles:

```html
<style>.dark { color-scheme: dark; }</style>
<script>
  (function () {
    var mode;
    try { mode = localStorage.getItem('theme'); } catch (e) {}
    var dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  })();
</script>
```

Save the visitor's choice under the same name, here `theme`. If your pages are prerendered, never put `light` or `dark` on a part of them from code: the server does not know the visitor's theme.

## Messages above dialogs
A browser draws an open dialog above everything else, also above toast messages. If your app uses both, add this to the providers of your app.

```ts
import { provideSpartanHlm } from './ui';

export const appConfig: ApplicationConfig = {
  providers: [provideSpartanHlm()],
};
```

## Right to left
Set the direction and the language on the page. Components, menus, dialogs and arrow keys follow.

```html
<html lang="ar" dir="rtl">
```

Pass your translated text to `labels` where a block has that input, and set `locale` for formatted dates and numbers. Any remaining words live in the copied source file and can be edited there. The previews on this website show Arabic when you switch them to right to left.

Hanken Grotesk has no Arabic letters, so add a font that does.

## Reduced motion
When someone's system asks for reduced motion, Arc-NG components change at once. The three durations in the tokens file drop to almost zero, so there is nothing to set up. Your own animations are not changed.
