# Agent Skills for Claude Code, Codex and Cursor

Free, open-source [Agent Skills](https://agentskills.io) from [SkillGrove](https://skillgrove.dev?utm_source=github&utm_medium=readme). Each one teaches your coding agent to produce one specific, finished result, and was tested end to end on Claude Code and Codex.

| Skill | What it makes | |
| --- | --- | --- |
| [Meta Tags Audit](skills/meta-tags-audit) | Find and fix missing titles, descriptions, share tags and sitemap gaps on every page. | [examples](examples/meta-tags-audit) · [page](https://skillgrove.dev/skills/meta-tags-audit?utm_source=github&utm_medium=readme) |
| [OG Image](skills/og-image) | Branded link preview images for every page, plus the meta tags that show them. | [examples](examples/og-image) · [page](https://skillgrove.dev/skills/og-image?utm_source=github&utm_medium=readme) |
| [README Polish](skills/readme-polish) | A README that gets a newcomer from "what is this?" to a working command in one screen. | [examples](examples/readme-polish) · [page](https://skillgrove.dev/skills/readme-polish?utm_source=github&utm_medium=readme) |

## Install

With the SkillGrove command line (asks you to sign in to a free account the first time):

```sh
npx skillgrove install meta-tags-audit --agent claude-code
```

Or copy a folder from `skills/` into your agent's skills folder:

| Agent | All projects | One project |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Cursor | `~/.cursor/skills/` | `.cursor/skills/` |

Start a new session, then ask for the result in your own words. For example:

- Meta Tags Audit: "Check our site's SEO tags before launch and fix whatever is missing."
- OG Image: "Make social preview images for the home page, docs and blog, and add the meta tags."
- README Polish: "Our README is a mess. Rewrite it so people can understand and try the project quickly."

## Examples

`examples/` holds what each skill actually produced in our test runs, unedited.

## More skills

These are 3 of the skills on [skillgrove.dev](https://skillgrove.dev/skills?utm_source=github&utm_medium=readme): launch videos, landing pages, pricing pages, docs sites, pitch decks, launch emails and more, each with real example output.

## License

Each skill is MIT licensed; see the `LICENSE.md` in its folder. The other skills on SkillGrove have their own license.

Not affiliated with Anthropic, OpenAI or Anysphere.
