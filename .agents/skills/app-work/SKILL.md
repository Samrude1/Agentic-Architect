---
name: app-work
description: >-
  Executes a ticket or feature end-to-end using a bounded multi-agent Builder -> Verifier -> Challenger
  loop with automatic bug-fixing iterations, then opens a Pull Request. Use whenever the user runs
  /work, /sprint, or asks to implement a GitHub issue or ticket.
---

# App Work & Challenger Loop Skill (`/work`)

This skill executes a ticket from start to finish with a **consumer-friendly safety net**: an independent Challenger agent hunts for real bugs before you ship, without nitpicking style or burning tokens in endless loops.

```mermaid
graph LR
    A["1. Load Ticket & Branch"] --> B["2. Builder Agent"]
    B --> C["3. Verifier (Checks)"]
    C --> D["4. Challenger Agent (Clean Context)"]
    D -- "BLOCKER found (max 2x)" --> B
    D -- "PASS" --> E["5. Summary & PR"]
```

---

## Workflow

### Step 1: Load Ticket & Prepare Branch
1. **If a GitHub issue number is given** (e.g. `/work #12` or `/work 12`) and `gh` is authenticated:
   - Fetch details: `gh issue view <num> --json number,title,body,labels`.
   - Ensure a clean working tree (warn user if unrelated uncommitted changes exist).
   - Create/checkout a feature branch: `git checkout -b feat/issue-<num>-<short-slug>` (or `fix/issue-<num>-<short-slug>`).
2. **If a local ticket ID is given** (e.g. `T-001` in `.agents/blueprint/TICKETS.md`) or a free-text task:
   - Read the ticket/task requirements and work on the current or a new feature branch as appropriate.

### Step 2: Builder Phase
- Follow `.agents/rules/fullstack-dev.md` and `.agents/blueprint/STYLE_GUIDE.md` (if present).
- For multi-file features, delegate implementation to a `self` subagent with the exact ticket acceptance criteria, affected files, and engineering rules. (For trivial 1-file edits, implement directly.)

### Step 3: Verifier Phase (Automated Project Checks)
Inspect `package.json` (or `.agents/blueprint/ARCHITECTURE.md`) and run **only the checks that actually exist** in the project:
- Type check (e.g., `npx tsc --noEmit` if `tsconfig.json` exists)
- Lint (e.g., `npm run lint` if defined)
- Unit/API tests (e.g., `npm test` if defined)
- Build (e.g., `npm run build` if defined)

If any check fails, fix it before calling the Challenger.

### Step 4: Challenger Phase (Adversarial QA — Clean Context)
Invoke a fresh `research` subagent (clean context — it must **not** inherit the Builder's reasoning) with:
- The ticket acceptance criteria
- `git diff` of all changes
- The Verifier check results

**Challenger Mandate (Strict Consumer-Friendly Rules):**
- **ONLY flag `BLOCKER` defects**:
  1. Missing or broken acceptance criterion from the ticket
  2. Runtime crash, unhandled error, or broken edge case (null/empty/invalid input)
  3. Security vulnerability (unvalidated input, injection, exposed secret, missing auth check)
  4. Broken build, type error, or failing test
- **FORBIDDEN**: Style nitpicks, naming preferences, speculative refactors, or "nice-to-have" micro-optimizations. Label non-blocking observations as `NOTE` only.
- **Output format**: `VERDICT: PASS` or `VERDICT: FAIL` + numbered `BLOCKER` list with exact file paths and reproduction/fix hint.

### Step 5: Bounded Iteration Guardrail
- If `VERDICT: FAIL`:
  - Pass the `BLOCKER` list back to the Builder to fix, then re-run **Step 3 (Verifier)** and **Step 4 (Challenger)**.
  - **Hard cap: Maximum 2 fix iterations.**
  - If `BLOCKER` issues remain after 2 fix rounds, **stop**, summarize what was fixed and what remains blocked, and ask the user how to proceed.

### Step 6: Handoff & Pull Request
1. If `.agents/blueprint/TICKETS.md` was used, mark the ticket `DONE`.
2. Summarize changes, Verifier results, and Challenger verdict (including any non-blocking `NOTE`s).
3. **If on a feature branch and `gh` is available**:
   - Ask or push the branch and create a PR (`gh pr create --title "..." --body "Closes #<num> ..."`), or provide the exact command if the user prefers to review locally first.
