# Project Status & Roadmap (PROJECT_STATUS.md) - Agentic Architect

This document tracks verified implementation progress, active feature matrix, technical debt, and sprint action plans for **Agentic Architect**.

---

## 1. Executive Status
- **Current State**: Phase 1 (Canvas), Data Gate 1 (Prisma SQLite Zero-Config), Data Gate 2 (Backend APIs), Data Gate 3 (UI Components & Master-Detail), Multi-Format Diagram Export (PNG, SVG, Mermaid.js), Quality Suite (Security & Optimize), Codebase Optimization Engine (Bloated Files > 1k lines & Spaghetti Detection), Smart Tech Stack & .env Inference, Confirmation Dialogs, Live Workspace Bridge (Ihminen ⟷ Agentti), Native OS Folder Picker, Project Handover & Zero-Config Turnkey Packaging (.ZIP & Local Scaffolding with .env, types contract & 2-step setup, PulseDesk & TodoApp end-to-end verified), Core Web Vitals & Performance Tuning (`/app-perf`), & Automated Testing Suite (83 Vitest tests) Complete
- **Estimated Completion**: 100% (Production Ready)
- **Last Updated**: 2026-12-09
- **Key Focus**:
  - Interactive Visual Canvas with tier layout & edge animation.
  - Node Inspector with live audit & AI descriptions.
  - AI Co-Pilot Chat upgraded to AI SDK 7 SSE streaming with modern `sendMessage`, progress HUD, and empty state triggers.
  - Document parsing (`.pdf`, `.txt`, `.md`) with `pdf-parse` v2 native class support.
  - Data Gate 1: AI Prisma SQLite database schema generator & bidirectional relation integrity.
  - Data Gate 2: AI Next.js Route Handlers & Server Actions generator with Zod validation & local disk write.
  - Data Gate 3: AI React 19 + Tailwind CSS feature component generator with 4 KPI cards, search filtering, Master-Detail modal, and zero phantom imports.
  - Canvas Diagram Export: One-click export to PNG (2x retina), SVG vector, and Mermaid.js markdown syntax (`.mmd` & `.md`).
  - Project Handover & Packaging: Zero-config turnkey standalone `.zip` export (JSZip) with complete Next.js 15 App Router boilerplate, embedded active `.env` (`file:./dev.db`), generated `src/types/index.ts`, `"setup"` script (`prisma db push && dev`), local target folder scaffolding with backups, interactive 5-step IDE quickstart, and Co-Pilot guidance trigger.
  - Smart Tech Inference: Auto-detects lightweight apps (no DB/API keys needed) vs. heavy SaaS (PostgreSQL, Stripe, Resend).
  - Environment Guidance: Auto-generates `.env.local.example` with exact API key sourcing instructions and disk-writer.
  - Quality Suite: One-click "Security Check" (OWASP) and "Optimize Code" (Bloated files > 1,000 lines, spaghetti code, composite indexes, caching, memoization).
  - Confirmation Dialog ("Oletko varma?"): Prevents accidental background triggers or file overwrites.
  - Security & Path bounds validation enforced across filesystem writes.
  - Vitest automated testing suite with 83 passing tests across 19 test files (0 failures, ~4.8s runtime).

---

## 2. Feature Matrix

| Feature Domain | Module / Component | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Document Input** | `file-parser.ts`, `idea-input-form.tsx` | 🟩 Complete | Parses `.pdf`, `.txt`, `.md` into prompt context |
| **Visual Canvas** | `architecture-canvas.tsx` | 🟩 Complete | 4-tier React Flow diagram with custom node styles |
| **Node Inspector** | `node-inspector.tsx` | 🟩 Complete | Live node title, tag editing, AI descriptions, single-node audit |
| **AI Co-Pilot** | `architecture-agent.ts`, `/api/chat` | 🟩 Complete | Structured AI system breakdown & OpenRouter streaming |
| **Data Gate 1 (Prisma)** | `codegen.ts`, `code-viewer.tsx` | 🟩 Complete | AI Prisma SQLite schema generation & direct filesystem output |
| **Data Gate 2 (APIs)** | `codegen.ts`, `playground-workspace.tsx` | 🟩 Complete | Next.js Route Handlers & Server Actions generator with Zod validation |
| **Data Gate 3 (UI)** | `codegen.ts`, `playground-workspace.tsx` | 🟩 Complete | React 19 + Tailwind CSS feature components with 4 KPI cards & Master-Detail modal |
| **Export Formats** | `mermaid-export.ts`, `export-modal.tsx` | 🟩 Complete | Canvas diagram export as PNG (2x), SVG, and Mermaid.js (`.mmd` & `.md`) |
| **Project Handover & .ZIP**| `handover.ts`, `project-handover-modal.tsx` | 🟩 Complete | Standalone `.zip` generation with active `.env`, `src/types/index.ts`, target folder scaffolding, 2-step setup & Co-Pilot trigger |
| **Tech Inference & .env** | `tech-stack.ts`, `env-dialog.tsx` | 🟩 Complete | Auto-detects app tier (Lightweight/Standard/Heavy), DB need, and generates `.env.local.example` |
| **Quality Suite (Audit)** | `audit.ts`, `audit-modal.tsx` | 🟩 Complete | 1-click Security Check (OWASP) & Optimize Code with scorecard modal |
| **Codebase Optimizer** | `audit.ts`, `playground-workspace.tsx` | 🟩 Complete | Scans disk for files > 1,000 lines, spaghetti code, indexes, Next.js cache |
| **Safety / Confirmation** | `confirm-action-dialog.tsx` | 🟩 Complete | "Oletko varma?" confirmation gate before heavy actions/disk writes |
| **Project CRUD** | `project.ts`, `delete-project-button.tsx` | 🟩 Complete | Save/load/delete projects in SQLite DB |
| **Security & Paths** | `.env.local`, `codegen.ts`, `path-security.ts` | 🟩 Complete | API key isolated in `.env.local`, strict path bounds & scaffold validation |
| **Automated Testing** | Vitest (`tests/unit/`) | 🟩 Complete | 83 unit & security tests passing across 19 test files |
| **Workspace Modularization** | `workspace/*.tsx` | 🟩 Complete | Gate1/Gate2/Gate3 tab components & HomebasePathCard extracted |
| **Live Workspace Bridge** | `chat-sidebar.tsx`, `/api/chat`, `workspace-context.ts` | 🟩 Complete | Bi-directional state & code updates (Ihminen ⟷ Agentti) |
| **Topology & Graph Resilience**| `route.ts`, `playground-workspace.tsx` | 🟩 Complete | Full edge topology mapping, partial graph update merging & position guard |
| **Foolproof Gate Workflow** | `gate1/2/3*.tsx`, `playground-workspace.tsx` | 🟩 Complete | Single-action priority, visual step banners (1/3, 2/3, 3/3), next-step buttons & dynamic header badges |

*Status Legend: 🟩 Complete | 🟨 In Progress | 🟥 Defect / Missing | ⬜ Planned*

---

## 3. Prioritized Action Plan

1. **Step 1: Security & Path Sanitization**: 🟩 Completed (Secrets in `.env.local`, `path.relative` path traversal check).
2. **Step 2: Test Infrastructure**: 🟩 Completed (Vitest + jsdom configured with 19 passing tests covering security bounds, file parsing, and architecture engine).
3. **Step 3: Data Gate 2 Code Generation**: 🟩 Completed (Next.js API route handlers, server actions, Zod validation schemas, workspace Gate 2 tab, and disk writer).
4. **Step 4: Export Formats & Data Gate 3**: 🟩 Completed (Canvas diagram export as PNG/SVG & Mermaid.js with `export-modal.tsx`, plus Data Gate 3 UI Component Generator with live state & disk writer).

---

## 4. Technical Debt & Maintenance Tracking

1. ~~**`playground-workspace.tsx`, `audit.ts`, `handover.ts` Modularization**~~: 🟩 **Resolved (2026-12-09)**:
   - Extracted `WorkspaceStatusBanners`, `useWorkspaceAudits`, `useDiskDiffWriter`, and `src/lib/canvas-topology.ts` (`playground-workspace.tsx`: ~1,330 → 759 lines).
   - Decomposed `audit.ts` (768 → 185 lines) into `src/lib/audit/audit-engines.ts` and `audit-markdown.ts`.
   - Decomposed `handover.ts` (757 → 266 lines) into `src/lib/codegen/scaffold-templates.ts`.
   - *Optional future cleanup*: Extract modal wrappers from `playground-workspace.tsx` into `WorkspaceModals` if targeting `< 500` lines.
2. ~~**Co-Pilot Remediation & Fallback Template Sync (`remediation-templates.ts`, `smart-templates.ts`)** (P1 - High)~~: 🟩 **Resolved (2026-12-09)**:
   - Switched `PATCHED_PRISMA_SCHEMA` and `OPTIMIZED_PRISMA_SCHEMA` to Zero-Config SQLite (`provider = "sqlite"`, removed `@db.Text`), added Master-Detail modal parity + resilient `fetch("/api/endpoints")` hydration to `OPTIMIZED_UI_CODE` and `generateSmartEnglishUiCode`, and added contract coverage in `tests/unit/remediation-templates.test.ts`.
3. **`codegen.ts` Action / Template Monolith** (P3 - Low): 🟩 Resolved (2026-10-04). Extracted template generators into `src/lib/codegen/smart-templates.ts`, keeping `codegen.ts` at 482 lines.
4. **Accessibility & SEO Polish (`layout.tsx`, `workspace-header.tsx`, `projects/[id]/page.tsx`, `node-inspector.tsx`)** (P2 - Medium):
   - Switch `<html lang="en">` to `lang="fi"`, add `<main>` landmarks on `/` and `/projects/[id]`, add `role="tablist"`/`role="tab"`/`aria-selected` on workspace view tabs, add `aria-label` on icon-only buttons, bind `htmlFor`/`id` in `NodeInspector`, fix `<h1>`→`<h3>` heading skip on `/projects/[id]`, and add OpenGraph/`generateMetadata`.
5. **Bundle & Test Velocity Optimization (`package.json`, `vitest.config.mts`)** (P2 - Medium):
   - 🟩 **Vitest `node` environment resolved (2026-12-09)**: Switched `vitest.config.mts` from `jsdom` to `node` (test runtime 18.48s → 3.86s).
   - *Remaining*: Move `shadcn`, `@types/jszip`, and `@types/pdf-parse` from `dependencies` to `devDependencies`, and evaluate consolidating dual `openai` + `@ai-sdk/openai` dependencies.
6. **Next.js CSP Production Hardening & `/api/chat` Payload Caps** (P2 - Medium):
   - Gate `'unsafe-eval'` in `next.config.ts` `script-src` to `NODE_ENV !== "production"` and cap `messages` array length (e.g., `.max(60)`) in `src/app/api/chat/route.ts`.
7. **Style Guide Synchronization (`STYLE_GUIDE.md`)** (P3 - Low):
   - Update `.agents/blueprint/STYLE_GUIDE.md` to reflect the active Tailwind CSS v4 `@theme inline` + OKLCH tokens in `src/app/globals.css` rather than legacy hex/BEM classes, and move inline selection styles in `architecture-canvas.tsx:87-88` to CSS classes.
8. **Prisma CLI Sub-dependency CVEs** (Tracked / Non-blocking):
   - 4 High CVEs in internal `@prisma/config` dev tools (tracked in `SECURITY_AUDIT.md`). Runtime unaffected (app uses SQLite/libsql).

