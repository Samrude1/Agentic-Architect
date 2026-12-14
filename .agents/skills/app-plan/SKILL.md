---
name: app-plan
description: >-
  Turns a researched feature or requirement into a structured GitHub Issue (or local ticket fallback)
  with clear acceptance criteria, scope, and implementation steps. Use whenever the user wants to
  create a ticket, plan a feature, or runs /plan.
---

# App Ticket Planning Skill (`/plan`)

This skill converts a feature idea or `/research` brief into a crisp, testable ticket ready for `/work`.

---

## Workflow

### Step 1: Gather Context
- Use the preceding `/research` brief if available in the conversation, or read `.agents/blueprint/PRD.md` and relevant files to confirm scope.
- Keep scope **small and shippable** (one cohesive feature or fix per ticket). If the request is large, propose splitting it into 2–4 ordered tickets.

### Step 2: Draft Ticket Content
Structure every ticket with:
- **Title**: Concise imperative summary (e.g., `feat: add password reset flow`).
- **Context**: 1–2 sentences on why this is needed.
- **Acceptance Criteria**: Concrete, verifiable checkboxes (`- [ ] ...`).
- **Technical Scope**: Affected files/endpoints/components and any DB or env changes.
- **Out of Scope**: Explicit guardrails to prevent scope creep.

### Step 3: Create the Ticket
1. Check if GitHub CLI is available and authenticated (`gh auth status`).
2. **If `gh` is ready**:
   - Create the issue using `gh issue create --title "..." --body "..."` (add `--label` only if matching labels exist in the repo).
   - Return the created issue number and URL.
3. **If `gh` is unavailable or this is a local-only project**:
   - Append the ticket to `.agents/blueprint/TICKETS.md` with a sequential ID (e.g., `T-001`, status `TODO`) so `/work` can still consume it seamlessly.

### Step 4: Handoff
Report the ticket ID/URL and tell the user:
> Run `/work #<issue-number>` (or `/work T-001`) to build, challenge, and verify this ticket.
