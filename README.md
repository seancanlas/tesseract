# Tesseract

Skills and agents for loop-driven coding and ruthless review, for **OpenCode** and **Claude Code**.

> *Dread it. Run from it. Bloat arrives all the same.*

Tesseract bundles two skills and three agents that work as one system: a loop that plans, builds, verifies, reviews, and ships — and a reviewer that snaps everything that doesn't earn its place.

## What's inside

| Component | Type | What it does |
|-----------|------|--------------|
| `skills/mobius` | Skill | The loop: scope → analyze → plan → baseline tests → implement → verify → review → re-test → commit & push. Triggers on `mobius loop` / `mobius skill`. |
| `skills/thanos` | Skill | The reviewer: correctness and security first, then extra code, needless complexity, and architecture bloat (KISS, YAGNI, SOLID, pragmatic DRY). Triggers on `thanos review` / `thanos snap`. |
| `agents/code-architect` | Agent | Read-only architect. Analyzes existing patterns, produces implementation blueprints, and reviews plans and review findings against scope. |
| `agents/coder` | Agent | Universal Staff Engineer. Polyglot, convention-adapting implementation plus tests and verification. |
| `agents/principal-swe` | Agent | Principal full-stack engineer. PHP + React/TypeScript, Tailwind, accessibility, and secure API contracts. |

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
  coder or principal-swe ──► implement with tests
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
- **Code-architect** is read-only; the orchestrator persists the plan it shapes.
- **Mobius** exits when tests pass, no actionable in-scope findings remain, and the change is committed and pushed. A round cap (3) stops runaway loops.

## Installation

### Claude Code

```
codex plugin add tesseract@github:seancanlas/tesseract
/plugin install tesseract@tesseract
```

Claude Code reads `.claude-plugin/plugin.json`. Skills appear as `/tesseract:thanos`, `/tesseract:mobius`; agents are namespaced as `tesseract:code-architect`, `tesseract:coder`, `tesseract:principal-swe`.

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

The plugin registers both skills (`mobius`, `thanos`) and all three agents (`code-architect`, `coder`, `principal-swe`) when loaded.

### Codex

From disk (no marketplace needed):

1. Copy the plugin into Codex's plugin directory:

   ```sh
   cp -R /path/to/tesseract/.claude ~/.claude/plugins/tesseract
   ```

   Or point Codex at the repo directory via `--add-dir` in your Codex config.

2. Verify it loaded:

   ```sh
   codex plugin list    # should show tesseract
   ```

3. Use the skills and agents:

   - `/tesseract:thanos` / `/tesseract:mobius` — skills
   - `tesseract:code-architect` / `tesseract:coder` / `tesseract:principal-swe` — agents (namespaced under the plugin)

Or, from a running session, you can also `/plugin marketplace add seancanlas/tesseract` if you've configured the marketplace source pointing at this GitHub repo.

### Marketplace (future)

To publish to the Codex marketplace, a separate marketplace repo would be needed (a `marketplace.json` root with `plugins` entry referencing `./plugins/tesseract`). That's a separate process from the disk-based install above.

### Manual / local use

Copy `skills/<name>/` into your agent's skills directory, or point OpenCode at this repo's `skills` folder via the `skills` array in `opencode.json(c)`. For local OpenCode plugin development, put the repo path in `plugins` and run `opencode service restart`.

## Usage examples

- `Use the mobius skill to implement this feature request`
- `mobius loop: add CSV export to the reports page`
- `thanos review my current changes`
- `thanos snap this module — preserve its public behavior`
- `Audit this repo's architecture with thanos`
- `Plan this with code-architect, then implement with coder`

## Repository layout

```
tesseract/
├── .claude-plugin/
│   ├── plugin.json        # Claude Code manifest
│   └── marketplace.json   # Claude Code install from GitHub
├── src/
│   └── opencode.ts        # OpenCode plugin server entry
├── package.json           # OpenCode plugin package
├── skills/
│   ├── mobius/SKILL.md
│   └── thanos/SKILL.md
└── agents/
    ├── code-architect.md
    ├── coder.md
    └── principal-swe.md
```

## Which should I reach for?

| I want to... | Use |
|--------------|-----|
| Implement a complex task end-to-end | `mobius` |
| Review a diff or clean up code | `thanos` |
| Audit a whole repo's architecture | `thanos` (architecture scope) |
| Design a feature blueprint without editing | `code-architect` |
| Write or change code | `coder` or `principal-swe` |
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

MIT for the bundled skills, as noted in their frontmatter.
