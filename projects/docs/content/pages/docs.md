# Installation
> Add Arc-NG to an Angular app, one piece at a time. The code is copied into your project, so you can change anything.

## What you need
- Angular 22 or later
- Tailwind CSS 4
- Node.js 22.22.3 or later

## Set up your app
Run this once in the folder with your `angular.json`. It adds the design tokens and installs the npm packages Arc-NG needs. The tokens only define names, so your existing pages keep their look.

```bash
npx arc-ng init
```

A new app with an empty stylesheet also gets page styles in `arc-base.css`: the background, text colour and fonts. To add them to an app that already has styles, run this.

```bash
npx arc-ng init --base
```

## Add a component or block
Use the name shown on its page. Everything it depends on is added too.

```bash
npx arc-ng add dialog
```

```bash
npx arc-ng add stats-overview
```

Components go to `src/app/ui` and blocks to `src/app/blocks`. A file that already exists and differs is kept, and the command lists it. Pass `--overwrite` to replace it.

## Get updates
`update` refreshes the files you have not edited and lists the ones you have. Add `--dry-run` to see what would change.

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
Colours, radius, shadows and motion are CSS variables in your tokens file. To use your brand colour, change three of them:

```css
:root {
  --primary: oklch(0.45 0.16 265);
  --primary-hover: oklch(0.39 0.16 265);
  --primary-foreground: oklch(0.985 0 0);
}
```

Set the same three inside `.dark`. Check that text on `--primary` has a contrast of at least 4.5:1 in both.

Your values win wherever you put them, because the tokens are in a CSS layer. The [design system](/docs/foundations) page shows every token.

## Dark mode
Add the `dark` class to the `<html>` element. Menus and dialogs open outside your app's own element, so the class must be there and not further in.

```ts
document.documentElement.classList.toggle('dark', isDark);
```

## Right to left
Set the direction and the language on the page. Components, menus, dialogs and arrow keys follow.

```html
<html lang="ar" dir="rtl">
```

Pass your translated text to the inputs, and set `locale` where an input has that name. A few words, such as "Monthly" in the pricing plans, are in the copied file: change them there. The previews on this website show Arabic when you switch them to right to left.

Hanken Grotesk has no Arabic letters, so add a font that does.

## Reduced motion
When someone's system asks for reduced motion, Arc-NG components change at once. The three durations in the tokens file drop to almost zero, so there is nothing to set up. Your own animations are not changed.
