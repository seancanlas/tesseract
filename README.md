# Tesseract

Skills and agents for loop-driven coding and ruthless review, for **Claude Code**, **Codex**, and **OpenCode**. Skills are also installable through `npx skills`.

> *Dread it. Run from it. Bloat arrives all the same.*

Tesseract bundles two skills and two agents that work as one system: a loop that plans, builds, verifies, reviews, and ships — and a reviewer that snaps everything that doesn't earn its place.

## What's inside

| Component | Type | What it does |
|-----------|------|--------------|
| `skills/mobius` | Skill | The loop: scope → analyze → plan → baseline tests → implement → verify → review → re-test → commit & push. Triggers on `mobius loop` / `mobius skill`. |
| `skills/thanos` | Skill | The reviewer: correctness and security first, then extra code, needless complexity, and architecture bloat (KISS, YAGNI, SOLID, pragmatic DRY). Triggers on `thanos review` / `thanos snap`. |
| `agents/code-architect` | Agent | Read-only architect. Analyzes existing patterns, produces implementation blueprints, and reviews plans and review findings against scope. |
| `agents/omnigineer` | Agent | Universal Staff Software Engineer. Polyglot, convention-adapting implementation plus tests and verification. |

## How it all fits together

```
ask + context + scope
         │
         ▼
code-architect ──► analysis + implementation plan
         │
         ▼
run test suite (baseline; note pre-existing failures)
         │
         ▼
omnigineer ──► implement with tests
         │
         ▼
verify: tests, lint, typecheck, build
         │
         ▼
thanos review ──► findings triaged against original scope
         │              ├─ pre-existing or out of scope → ignored
         │              └─ new and in scope → code-architect reviews it
         │                                   └─ valid → plan updated → back to implement
         ▼
run test suite again
         │
         ▼
commit + push ──► loop finished
```

- **Thanos** reports findings in-session and never posts to a PR or external system unless asked.
- **Code-architect** is read-only; the main agent persists the plan it shapes.
- **Mobius** exits when tests pass, no actionable in-scope findings remain, and the change is committed and pushed. A round cap of 3 stops runaway review loops.

## Installation

### Claude Code

From a Claude Code session:

```
/plugin marketplace add seancanlas/tesseract
/plugin install tesseract@tesseract
```

Or from the CLI:

```sh
claude plugin marketplace add seancanlas/tesseract
claude plugin install tesseract@tesseract
```

Claude Code reads `.claude-plugin/plugin.json`. Skills appear as `/tesseract:thanos`, `/tesseract:mobius`; agents are namespaced as `tesseract:code-architect`, `tesseract:omnigineer`.

### OpenCode

```sh
opencode plugin add github:seancanlas/tesseract
```

or add it to `opencode.json(c)`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["github:seancanlas/tesseract"]
}
```

The plugin registers namespaced skills (`tesseract-mobius`, `tesseract-thanos`) and agents (`tesseract-code-architect`, `tesseract-omnigineer`) when loaded.

### Codex

```sh
codex plugin marketplace add seancanlas/tesseract
codex plugin add tesseract@tesseract
```

Or from a local clone, point Codex at the repo directory:

```sh
codex plugin marketplace add /path/to/tesseract
codex plugin add tesseract@tesseract
```

Codex reads `.codex-plugin/plugin.json` and the legacy-compatible `.claude-plugin/marketplace.json`. Codex plugins currently support skills but not plugin-bundled custom subagents, so Codex loads `mobius` and `thanos`; Mobius reads the bundled `agents/*.md` instructions directly when the agent roles are not registered.

### npx skills

```sh
npx skills add seancanlas/tesseract
```

This installs the skills (`mobius`, `thanos`) into the selected agent's skills directory. `npx skills` installs skills only, not `agents/`; when agent files are unavailable, Mobius performs those roles directly. Use the Claude Code or OpenCode plugin installs when you want the agents registered as subagents.

### Manual / local use

Copy `skills/<name>/` into your agent's skills directory. For Claude Code, also copy `agents/*.md` into `~/.claude/agents/` if you want unnamespaced agents. For local OpenCode plugin development, put the repo path in `plugins` in `opencode.json(c)` and run `opencode service restart`.

## Usage examples

- `Use the mobius skill to implement this feature request`
- `mobius loop: add CSV export to the reports page`
- `thanos review my current changes`
- `thanos snap this module — preserve its public behavior`
- `Audit this repo's architecture with thanos`
- `Plan this with code-architect, then implement with omnigineer`

## Repository layout

```
tesseract/
├── .claude-plugin/
│   ├── plugin.json        # Claude Code manifest
│   └── marketplace.json   # Claude Code / legacy Codex marketplace manifest
├── .codex-plugin/
│   └── plugin.json        # Codex manifest
├── src/
│   └── opencode.ts        # OpenCode plugin server entry
├── package.json           # OpenCode plugin package
├── skills/
│   ├── mobius/SKILL.md
│   └── thanos/SKILL.md
├── agents/
│   ├── code-architect.md
│   └── omnigineer.md
└── LICENSE
```

## Which should I reach for?

| I want to... | Use |
|--------------|-----|
| Implement a complex task end-to-end | `mobius` |
| Review a diff or clean up code | `thanos` |
| Audit a whole repo's architecture | `thanos` (architecture scope) |
| Design a feature blueprint without editing | `code-architect` |
| Write or change code | `omnigineer` |
| Check "is this over-engineered?" | `thanos` |

## Fun facts

- **Tesseract** — the collection of *n*-dimensional pieces that make up a whole: here, the skills, agents, and loops that assemble into one workflow.
- **Mobius** — a loop with no sides, which is exactly the point: the review feeds the plan, the plan feeds the implementation, until nothing is left to fix.
- **Thanos** — "Perfectly balanced, as all things should be." When there's nothing unnecessary to snap, that's the review result.
- **Triggers are literal.** Alias phrases like `thanos review`, `thanos snap`, `mobius loop`, and `mobius skill` are listed so agents pick the right skill up without extra prompting.
- **No PR spam.** Reviews land in the session, not as unrequested comments on your pull requests.

## Credits

- `thanos` — by [seancanlas](https://github.com/seancanlas), MIT.
- `mobius` — from openhands, MIT; reshaped to use this directory's agents and `thanos` skill.
- Agents adapted from personal agent definitions; keep the prompt-defense baseline whenever you edit them.

## License

MIT. See `LICENSE`; skills also carry the license in their frontmatter.