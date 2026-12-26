---
name: goldfish-review
description: Review Arc-NG with fresh sessions that know only what the repository says, then check and fix what they find. Use when asked for a goldfish review, an elephant and goldfish review, or a full check of the project or one part of it, for example before a release.
---

# Goldfish review

You are the elephant: you keep the history, decide what is true and make the changes. The goldfish only
read and report.

## 1. Prepare
- Run `npm run build` and `npm test`. Goldfish read the built output, and must not build themselves.
- Bring `ARCHITECTURE.md` up to date with what you know. A goldfish cannot ask you.

## 2. Send the goldfish
Start one `goldfish` agent per part, at the same time. For a review of one part, start one.

| Part | Files |
|---|---|
| Components | `projects/ui` |
| Blocks | `projects/blocks` |
| CLI and registry | `projects/cli`, `projects/registry` |
| MCP server, scripts and CI | `projects/mcp`, `scripts`, `.github`, root config |
| Website code | `projects/docs/src` without `demos/` |
| Docs and examples | every `.md` file, `projects/docs/content`, `projects/docs/src/app/demos` |

Tell each one only its part and files. Do not tell it what you suspect or what was found before: it would
go and confirm that.

## 3. Check every finding
A finding is a claim, not a fact. Open the code or run the case yourself before you accept it. Drop the ones
that are wrong. If a goldfish misread something because the docs are unclear, the docs are the finding.

## 4. Fix
- Bugs: fix with a test that fails without the fix.
- Docs: fix the file that is wrong. Put knowledge that was only in your head in `ARCHITECTURE.md`.
- Ask the user about anything that changes what the product does or how it looks.
- Add what users will notice to `## [Unreleased]` in `CHANGELOG.md`.

## 5. Finish
Run the three checks in `ARCHITECTURE.md`. If docs changed a lot, send one new goldfish to read only the docs
and say what it still cannot answer. Then tell the user what was fixed, what was left and what nobody checked.
