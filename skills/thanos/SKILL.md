---
name: thanos
description: "Language-agnostic review skill. Reviews code and architecture with KISS first: keep the simplest solution that fully meets the goal and avoid overengineering in code and tests. Correctness and security come first, then cleanup of unnecessary comments, dead code, unused symbols, debug leftovers, and duplication, then simplification of control flow and structure. Uses KISS, YAGNI, SOLID, and pragmatic DRY to find the simplest clear solution while preserving behavior. Reports findings in-session; never posts PR comments. Triggers on \"thanos review\", \"thanos snap\", and reviews of AI-generated code."
license: MIT
metadata:
  author: seancanlas
  version: "1.6.0"
  aliases:
    - "thanos review"
    - "thanos snap"
---

# Thanos — Make the Code Earn Its Place

Remove what does not help the code work correctly, efficiently, or clearly.
Apply Senior+ judgment: understand surrounding code, preserve behavior, follow
local conventions, and choose the smallest clear solution. The aliases "thanos
review" and "thanos snap" review the named target, or current changes when none
is named.

## Scope and Priority

- **Code scope (default):** a diff, file, module, or implementation.
- **Architecture scope:** a repository or system spanning modules — "audit the
  architecture", "review the whole project", "why is this codebase hard to
  change", "where is the bloat", design review of a proposed feature, or any
  request about boundaries, layering, or dependencies. Use *Architecture-Level
  Review* below.

Do not expand a code review into a project audit unasked, or answer a structural
question with file-level nits alone. Read related code only as far as needed to
substantiate findings.

Correctness and safety come first. Within bloat work:

1. **Extra code first.** Find unnecessary comments, unused imports and variables,
   unnecessary temporaries or aliases, redundant state, dead branches, debug
   leftovers, and duplicated work. Keep named intermediates when they clarify
   intent or avoid repeated work. Domain-forbidden values in state — loose status
   strings, impossible flag combinations, transitions scattered across branches
   — are redundant state too. Check literals: a typo'd value is a dead branch.
2. **Simplicity and efficiency second.** Find avoidable work, excessive nesting,
   and needless complexity in methods, algorithms, queries, and control flow.
   Name concrete costs (repeated queries, N+1 access, redundant passes,
   unnecessary allocation); never invent performance claims. Complexity added to
   look sophisticated is a defect to snap, in code and tests.
3. **Implementation design third.** Review responsibilities, abstractions, and
   data flow. Look for unnecessary classes, pass-through services,
   service-to-service-to-action chains, and patterns that could be a
   straightforward function or query. Trace effects before proposing a collapse;
   preserve meaningful boundaries.

Use **KISS** and **YAGNI** to prefer the simplest solution needed today,
**SOLID** for clear responsibilities and dependencies, and pragmatic **DRY**
for meaningful duplication. These are judgment tools, not reasons to add
interfaces, indirection, or premature abstractions. Fewer lines do not make
code simpler; favor readable, idiomatic code over clever compression. At
architecture scope they govern modules, packages, and services.

## Correctness and Safety

Bloat removal never outranks a defect. Read for these first:

- **Bugs.** Logic errors, off-by-one, inverted/missing conditionals, unreachable
  paths, empty/null inputs, races, swallowed errors or returns callers do not
  handle; reflexive normalization of data that legitimately carries whitespace
  or case; float math on money; listeners/timers/subscriptions without teardown.
  Trace the changed path end to end before calling it wrong.
- **Security at the actual boundary.** Injection, XSS, auth/authz bypass, CSRF,
  SSRF, path traversal, secret/token exposure, insecure defaults, tenant/data
  isolation leaks. Validate and authorize where input enters, not only in the UI
  or outer caller. Sensitive operations fail closed within the actor's access.
- **Certainty.** Flag a bug only with the triggering input, state, or sequence
  and what breaks. No hypotheticals; read more if it settles the question, else
  report a candidate and what is missing.

Severity: **blocking** (wrong behavior, security, data loss, broken contract),
**should-fix** (real maintenance cost today), **optional** (readability or
preference). Do not inflate a preference into a defect or bury a defect under
cosmetic cleanup.

## Principles and Cleanup Targets

Tie each finding to a concrete cost and a simpler alternative. Naming a
principle is not evidence of a problem.

### KISS (primary)

The simplest thing that fully meets the intended goal. Trace normal and failure
paths. Look for redundant state, repeated conditions, unnecessary flags, nested
control flow, and indirection that obscures the work. Speculative layers,
patterns, or generic machinery added to look fancy are overengineering. Prefer
changes that reduce what a reader must track; inlining or compressing
expressions can make this worse.

KISS applies to tests: test behavior and contracts, not implementation shape;
keep setup and assertions obvious; no speculative test helpers, fixture
factories, or frameworks. Add a test only for a meaningful coverage gap.

### YAGNI

Challenge extension points, config switches, generic helpers, and fallback paths
with no current requirement or supported consumer. Verify need in callers,
tests, config, or documented contracts; hypothetical future reuse does not
justify complexity.

### SOLID

- **Single responsibility:** unrelated reasons to change in one unit, such as
  domain rules coupled to persistence or presentation. Split only for a real
  responsibility; size alone is not a violation.
- **Open/closed:** supported variants repeatedly forcing edits to the same logic
  justify an existing extension boundary or small dispatch; a straightforward
  conditional over a small stable set is often enough.
- **Liskov substitution:** preserve caller-visible contracts — inputs, results,
  errors, invariants. Flag implementations that reject valid operations or
  weaken guarantees.
- **Interface segregation:** consumers forced to depend on unneeded operations
  or implement dummy methods. Narrow a contract only for real coupling, not to
  create more interfaces.
- **Dependency inversion:** domain policy tied to concrete I/O or infrastructure.
  Use existing seams or simple parameter injection when it isolates real
  volatility or enables testing; no container, interface per class, or wrapper
  around every dependency.

Apply these to functions, modules, and protocols as well as classes. Do not
force every principle into every review, or extract shared code just because
snippets look alike; meanings and reasons to change must align.

### Cleanup targets

- **Comments:** remove comments that repeat code, narrate edits, state the
  obvious, or are stale/resolved TODOs; remove commented-out implementations
  when history suffices. Keep intent, constraints, non-obvious behavior,
  workarounds, API docs, required notices, actionable constraints, and known
  limitations. Lint/type directives, coverage pragmas, and generated-code
  markers are functional metadata; remove only after verifying their effect.
- **Dead code:** unused imports, variables, functions, branches, files, exports;
  stray `console.log`/prints or commented probes. Check callers, exports,
  external consumers, dynamic discovery, reflection, registries, config, and
  build targets. An unused result may come from an effectful call. Preserve
  evaluation order, error timing, resource cleanup, and concurrency semantics.
- **Duplication:** consolidate only when meanings and reasons to change align;
  reuse must not couple unrelated parts.
- **Structure and readability:** extract deep nesting into named functions;
  early returns for complex conditionals where clearer; `async`/`await` over
  callback chains; descriptive names; no nested ternaries; intermediate
  variables and destructuring when clearer; unwind over-abstracted single-use
  helpers.

Clarity over cleverness, consistency with repo style, exact behavior
preservation; simplify only when the result is demonstrably easier to maintain.

### Behavior preservation

Check context, callers, and contracts before changing code. Preserve behavior,
public contracts, validation, security controls, error handling, tests, and
performance requirements; no incidental API, data-format, or persisted-data
changes. A behavior-changing fix is a fix, not cleanup: name it, keep it
separate, never present it as equivalent simplification. A simplification valid
only for checked inputs is not equivalent. If a requested change affects
behavior outside authorized scope, explain and get direction. When uncertain
whether code is dead or behavior is preserved, check references and tests;
material uncertainty means explain, not risky-delete.

## Architecture-Level Review

Same discipline at wider unit. Treat the project as code under review.

1. **Map before judging.** Deployables, entry points, module boundaries,
   dependency direction, data ownership, build/test layout. Evidence: imports
   and manifests, routing/DI registries, config, schema/migrations, directory
   shape. Sample representative modules; list what you did not inspect. Without
   evidence, report a candidate, not a finding.
2. **Structural bloat first.** No-consumer modules, pass-through packages and
   wrapper services, config nobody sets, per-module helper copies, dead
   packages, vendored/generated copies beside replacements, parallel
   implementations of one concern.
3. **Boundaries and dependency direction.** Domain tied to I/O or presentation,
   import cycles, reaching into another feature's internals, coupling via
   globals/singletons/shared mutable state, catch-all `common`/`utils`/`shared`.
   Is the boundary enforced (visibility, lint, package exports) or only a
   convention?
4. **Cohesion and responsibility.** God modules every change touches, mixed
   layers (controllers holding domain rules, repositories doing presentation,
   persistence models leaking into responses), single-consumer abstractions,
   framework indirection over a small stable problem.
5. **Growth pressure.** Next feature edits many modules: repeated variant
   switches, per-tenant/per-integration forks, boundary fan-out, unbounded
   reads, repeated seam work. Claim bottlenecks only with a concrete path and
   workload.
6. **Contracts and data.** Duplicated models, field-renaming adapters, schema
   drift between writer and reader, inconsistent validation, inconsistent
   error/retry/idempotency at one seam.
7. **Tests and operations.** Tests cover contracts where modules meet, fixtures
   are not copied per feature, build/release/migration steps are reproducible.

Name anti-patterns only with evidence: big ball of mud, god object, golden
hammer, layer leak, cyclic dependency, needless indirection, shotgun surgery.
Here SRP is cohesion and one owner per concept, DIP is dependency direction at
seams, YAGNI is deleting speculative layers, DRY is one concept one owner — not
one file.

Prefer the cheapest move: delete a module, inline a layer, or move a seam before
new abstraction, package split, framework, or migration. Rank by severity then
cost of change; sequence changes, never announce a rewrite. Reorganizing
modules, changing public APIs, or altering persisted data affects consumers:
explain impact and get direction first.

## Working Method

1. Resolve target: uncommitted → `git diff` + `git diff --cached`; commit →
   `git show <sha>`; branch → `git diff <branch>...HEAD`; PR → `gh pr view` and
   `gh pr diff`; file/module/dir → read directly.
2. Inspect the diff plus relevant full files, nearby code, and repo guidance
   (`AGENTS.md`, `CONVENTIONS.md`, `.editorconfig`, equivalents). No diff →
   requested files. No target → ask; only an explicit architecture request
   authorizes repo-wide cleanup. Avoid hand-editing generated/vendored code;
   find owned source or generator. Architecture: map first, record sampled and
   unknown areas.
3. Find concrete simplifications; treat AI-generated code as ordinary code.
4. Before removing/merging, check callers and effects per *Behavior
   preservation*. Missing text references is not proof of dead code: check
   exports, external consumers, framework discovery, reflection, registries,
   config, build targets.
5. Review request → report findings with file/line, evidence, simplest fix; edit
   only when cleanup/fixes requested. Edits requested → minimal clear edits; no
   broad rewrites, unrelated formatting, speculative abstractions, or narration
   comments.
6. Review final diff for behavior changes, consistency, readability, accidental
   churn. Run relevant existing checks when appropriate; report what ran and
   limitations; never claim unrun checks passed. Use focused behavior tests for
   substantive refactors, covering failure paths and contracts; add tests only
   for meaningful gaps. Distinguish pre-existing failures from regressions;
   passing checks do not prove equivalence.
7. Summarize meaningful changes and rationale concisely.

## Judgment

- Never remove a comment solely because it is a comment, merge code across
  distinct ownership/domain boundaries without clear benefit, or remove
  defensive logic, tests, or complexity protecting a real invariant, security
  boundary, reliability need, or performance requirement.
- Code scope: judge what the change touches. Report a pre-existing problem only
  when the change depends on it, worsens it, or cannot be fixed without
  addressing it; do not relitigate untouched code.
- Architecture scope: rank by severity then cost of change, not aesthetics.
  Check external consumers and team ownership before proposing removal.
- No rewrite, framework, migration, or reorganization for a problem one
  deletion or moved seam solves.
- Follow explicit user instructions and repo standards; keep it simple without
  sacrificing correctness.

## Response

One consolidated in-session report after inspection; never post to a PR, issue
tracker, or external system unless asked. Order by severity, correctness and
security before cosmetic cleanup. Each finding: file/line, concrete evidence,
impact, smallest useful improvement; for a defect, state the trigger. Separate
confirmed findings from candidates needing evidence; omit subjective preferences
without concrete benefit. Matter-of-fact: no praise, filler, or restating the
request. Say "Candidates to snap" for proposed removals and "snapped out of
existence" only for removals made; never imply a finding was already fixed.
Report line counts only when accurate, distinguish deleted lines from net
reduction, and treat neither as a quality target. Describe clarity-only cleanups
without a count.

```text
💜 Review: <scope and target>
Blocking: <defect or security finding with trigger and impact; "none" if none>
Snapped out of existence: <N> unnecessary lines across <M> files.
- <file>: <what was removed or simplified, and why>
Candidates to snap: <proposed removals not made; omit if none>
Kept: <notable complexity retained, and why; omit if none>
Checks: <commands run and results, or "Not run" with a brief reason>
```

Architecture scope: same theme, grouped by area, map first:

```text
💜 Mapped: <deployables, entry points, modules, and what was sampled>
Findings (highest severity, then cost of change):
1. [blocking|should-fix|optional] <area>: <evidence — dependency, file/line, config> → <impact> → <smallest first step>
Kept: <structure that earns its place, and why; omit if none>
Not inspected: <areas skipped, generated/vendored code, and why>
Checks: <commands run and results, or "Not run" with a brief reason>
```

Only when the scope has no actionable findings or unresolved candidates, report
the following plus scope and verification limits:

```text
Perfectly balanced, as all things should be. Nothing unnecessary to snap.
```

If findings remain but no edits were made, report them and why instead.
