---
name: readme-polish
description: Rewrite a project's README so a newcomer understands what it is, why to use it and how to start in under a minute - a clear one-line description, quick start, usage, configuration and the right closing sections - with every command and feature verified against the code. Use when the user asks to improve, rewrite, clean up or write a README, or to make a repo ready to share or launch.
---

# README Polish

A README is the landing page of a repository. Rewrite it so the first screen answers: what is this, who is it for, how do I try it. Everything in it must be true for the current code.

## 1. Read before writing

- The current README (keep facts, links and anything project-specific that is still correct).
- How it's installed and run: `package.json` (name, `bin`, scripts, engines), `pyproject.toml`, `Cargo.toml`, `go.mod`, `Makefile`, Dockerfile, CLI argument parsing, config files and env var usage (`.env.example`, `process.env.*`, `os.environ`).
- License file, contributing guide, changelog, docs folder, examples folder, CI config, existing screenshots or GIFs.
- The repo URL (`git remote get-url origin`) for links and badges.

## 2. Verify every claim

Before you write a command, flag or feature, find it in the code. Run harmless commands when you can (`--help`, `--version`, the test or build script) to confirm they work as described. If something in the old README no longer exists, drop it or ask. Never add:

- features, integrations, platforms or performance numbers the code doesn't show;
- badges for services the project doesn't use (only add a badge if its source exists: CI workflow, published package, license file);
- testimonials, user counts or "used by" logos;
- screenshots that don't exist (leave a clearly marked `<!-- Screenshot: ... -->` comment instead, and tell the user).

## 3. Structure

Use `templates/README.md` as the skeleton. Keep this order and drop sections that have no real content:

1. **Name and one-line description**: what it does for whom, in plain words ("Keep .env files in sync across your team"), not the category ("A modern environment variable manager").
2. **Short pitch**: 2 to 4 sentences or 3 bullets on the problem and what changes for the user.
3. **Visual** (if a real screenshot, GIF or short terminal sample exists).
4. **Quick start**: the shortest path from nothing to a working result, as copy-paste commands, in order, with the expected output when it helps.
5. **Usage**: the main commands or API with one real example each.
6. **Configuration**: options, env vars and files, as a table with defaults (from the code).
7. **How it works** (only if it builds trust, e.g. security or data handling).
8. **FAQ / Troubleshooting** (only real, common questions; from issues or docs if any).
9. **Contributing**, **License** (match the LICENSE file exactly), links to docs/changelog.

## 4. Style

- Lead with the user's goal; use "you". Short paragraphs, sentence-case headings.
- Code blocks with a language tag, commands that can be pasted as-is (no `$` prompt unless output is shown).
- Keep it skimmable: a newcomer should get to a working command within the first screen.
- Match the project's existing tone and keep its spelling conventions.
- Long reference material belongs in `docs/`; link to it rather than pasting it.

## 5. Hand over

Write the new `README.md` in place (the old one stays in git). Tell the user what changed (sections added, removed, corrected), anything you couldn't verify or left as a marked placeholder (screenshots, badges, a demo URL), and commands you ran to check the quick start.
