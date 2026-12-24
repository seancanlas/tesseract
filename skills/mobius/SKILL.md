---
name: mobius
description: "Loop skill for agentic coding. Runs a structured analyze → plan → implement → verify → review → commit-and-push loop using the local agents (code-architect, omnigineer) and the thanos review skill. Triggers on \"mobius loop\" and \"mobius skill\"."
license: MIT
metadata:
  author: openhands
  version: "1.1.0"
  aliases:
    - "mobius loop"
    - "mobius skill"
---

# Mobius — Loop Skill for Agentic Coding

A structured loop skill for agentic coding that breaks down complex tasks into clear, executable steps and repeats until the work is verified and reviewed.

This skill lives beside its supporting pieces in the tesseract directory:

- **Agents** — `../../agents/`: `code-architect`, `omnigineer`
- **Review skill** — `../thanos/SKILL.md`

Use them by name where the host exposes them (in Claude Code the plugin scopes names as `tesseract:code-architect`, etc.; in OpenCode they are `tesseract-code-architect`, `tesseract-omnigineer`, `tesseract-mobius`, `tesseract-thanos`); otherwise read the files and follow their instructions directly.

If an agent or sibling skill file is unavailable (for example after a skills-only `npx skills` install), perform that phase yourself using the same role guidance instead of stopping. Do not fail solely because a referenced file is missing.

## When to Use

Use Mobius when:
- You have extensive context or detailed instructions to implement
- The task involves multiple files or complex logic
- You want a structured, systematic approach
- You need thorough analysis followed by clean implementation and review

Skip Mobius for trivial single-file edits or plain questions; use `omnigineer` or `thanos` directly.

## Setup: Capture the Ask

Before starting, record a short scope note (in-session, or in the plan file if the host supports it) containing:

- the original ask and any context/constraints
- what is in scope and explicitly out of scope
- the target (diff, file, branch, or PR) and its base reference
- acceptance criteria

This note is the source of truth for review triage, so the loop still works if the original conversation is unavailable. If the target or requirements are ambiguous, ask before proceeding.

## Core Workflow

Repeat the phases below until the exit condition is met.

### 1. Analysis Phase

Use the **code-architect** agent to analyze the areas relevant to the ask: structure, conventions, dependencies, and existing patterns. Expand to callers or related modules only as needed, and note what was not inspected.

### 2. Planning Phase

Have **code-architect** produce a detailed implementation plan:
- Step-by-step changes needed
- Testing strategy and test cases
- Dependencies or prerequisites
- Files to create/modify, data flow, and build order

Append the plan to the scope note. If the plan changes public APIs, repo layout, or persisted data, explain impact and get direction first.

### 3. Test Baseline

If the project has a test suite, run it before implementation and record the command and result. Note pre-existing failures — they are out of scope and must not be attributed to this change.

### 4. Implementation Phase

Implement the plan with **omnigineer** — universal, polyglot; default choice.
Keep the implementation minimal, consistent with existing conventions, free of unnecessary abstraction, and covered by tests with explicit boundary validation.

### 5. Verify

Run the project's checks — tests, lint, typecheck, build — and fix failures before moving on. Report the commands run and their results. If the project has no test suite or tooling, say so rather than inventing checks.

### 6. Review Phase

Apply the **thanos** skill (`../thanos/SKILL.md`) to review the changes. Triage every finding against the recorded original ask, scope, and target:

- **Pre-existing** (already present in the base, outside the change) → ignore; note it as out of scope.
- **Out of scope** relative to the original ask → ignore.
- **New and in scope** → pass the comment to **code-architect** for review. If it holds, the change is added to the plan (code-architect is read-only; the main agent persists it), then go back to Implement → Verify → Review.

Repeat until the review yields no actionable in-scope findings, or a round cap of 3 is reached — report any leftover findings.

### 7. Tests After Review

After the review is clean (and after any edits it caused), run the project's test suite again and confirm it passes. Failures route back to Implement.

### 8. Version Control Phase

Before committing, inspect `git status` and stage only the files changed for this task; never stage unrelated user changes. If the current branch is the default branch and the user did not ask to commit there, create a task branch first. Commit the intended changes with a clear message, then push the branch to the remote. Once pushed, the loop is finished. If the project is not a git repo, has no remote, or pushing fails, report that instead of claiming completion.

## Exit Condition

The loop is finished when tests pass and the review reports no actionable in-scope findings, and the changes are committed and pushed.

## Project Rules (AGENTS.md)

Before executing, locate the workspace root `AGENTS.md` (or `CONVENTIONS.md`, `.editorconfig`) and follow its rules above any conflicting instructions here. If none exists, default to standard conventions: KISS, YAGNI, DRY, fail-fast, one change per edit, leave the codebase as clean as found.

## Implementation Style

The Mobius skill emphasizes:

- **Simplicity**: Solve the problem with the smallest possible change
- **Directness**: Skip unnecessary abstraction and boilerplate
- **Thoroughness**: Analyze relevant areas before implementing
- **Quality**: Review and verify against the original ask
- **Document**: Keep clear commit messages and documentation

## Usage Examples

> Use the Mobius skill to implement this complex feature request with detailed context
>
> The Mobius skill will analyze my codebase, plan the implementation, verify it, review it, and push

> Execute a full implementation loop: analyze code, plan changes, implement, test, review, and push
