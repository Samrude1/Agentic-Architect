---
name: app-research
description: >-
  Researches a proposed feature or bug fix before planning or coding: inspects codebase patterns,
  blueprint constraints, dependencies, edge cases, and risks. Use whenever the user asks to research
  a feature, investigate feasibility, or runs /research.
---

# App Feature Research Skill (`/research`)

This skill conducts a focused, read-only technical investigation before a ticket is created (`/plan`) or code is written (`/work`). It prevents wasted implementation effort and architectural drift.

---

## Workflow

### Step 1: Understand the Target Feature
- Identify what the user wants to research (feature idea, bug, integration, or refactor).
- Check `.agents/blueprint/PRD.md` and `.agents/blueprint/ARCHITECTURE.md` (if present) to verify how the request fits existing product goals and tech stack.

### Step 2: Explore the Codebase (Read-Only)
- For broad codebase surveys, delegate to a `research` subagent; for targeted lookups, search directly.
- Map out:
  1. **Existing patterns & helpers** to reuse (UI components, API envelopes, DB models, auth guards).
  2. **Files & modules affected** (frontend, backend, schema, tests).
  3. **Dependencies or external APIs** required (and whether any already exist in `package.json`).
  4. **Risks & edge cases** (auth/permissions, validation, migrations, performance, breaking changes).

### Step 3: Clarify Ambiguities (Only If Needed)
- If a key product decision has multiple valid directions (e.g., auth model, data storage, UX flow), list the 2–3 concrete options with trade-offs and a clear recommendation.

### Step 4: Deliver Research Brief
Present a concise, structured brief:

```markdown
## 🔍 Research Brief: <Feature Name>

- **Goal & Fit**: How it aligns with `PRD.md` / current architecture
- **Reusable Patterns**: Existing files/utilities to build upon
- **Affected Areas**:
  - Frontend: ...
  - Backend / API: ...
  - Data / Schema: ...
- **Risks & Edge Cases**: Key gotchas to handle
- **Recommendation**: Best implementation path

Next step: Run `/plan` to turn this into a ticket.
```
