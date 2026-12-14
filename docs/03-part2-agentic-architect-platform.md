# Agentic Architect — Product Platform and Visual Canvas Technical Report

[![Status](https://img.shields.io/badge/Status-Alpha%20%2F%20Active%20Development-orange.svg)](https://github.com/Samrude1/Agentic-Architect)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
![Tests](https://img.shields.io/badge/Tests-83%20Passing-brightgreen.svg)
![Security](https://img.shields.io/badge/OWASP-Audited-brightgreen.svg)

> **An AI-assisted architecture and code generation tool that transforms a business requirement in minutes into a visual system architecture and from there into inspectable, production-style code — ensuring a human approves every change before anything touches disk.**

> 🏛️ **AGENTIC ENGINEERING SUITE — PART 2: AGENTIC ARCHITECT (PRODUCT PLATFORM & VISUAL CANVAS)**  
> **Product Architecture and Technical Implementation Report (CTO / Product Management / Lead Architect)**  
> This report is a standalone technical volume in a three-part publication series:  
> • *Master Overview:* [01-master-brief-agentic-suite.md](./01-master-brief-agentic-suite.md) — Master Executive Brief  
> • *Part 1 (Development Engine):* [02-part1-agentic-development-system.md](./02-part1-agentic-development-system.md) — Development System & Engineering Standards  
> • *Part 2 (This Report):* Agentic Architect — Visual Canvas, 3x Data Gates & Deterministic Disk Writes

📎 **Source Code:** [github.com/Samrude1/Agentic-Architect](https://github.com/Samrude1/Agentic-Architect) &nbsp;·&nbsp; **Architecture & Implementation:** Sami Rautanen ([samirautanen.fi](https://samirautanen.fi)) &nbsp;·&nbsp; **License:** MIT

---

## 📑 Table of Contents

**Part I — Executive Summary (CEO)**
1. [At a Glance](#-at-a-glance)
2. [The Problem We Solve](#-the-problem-we-solve)
3. [The Solution](#-the-solution)
4. [Business Value](#-business-value)
5. [Value for the Individual User](#-value-for-the-individual-user)
6. [Why This Approach Is Different](#-why-this-approach-is-different)
7. [Honest Current Status](#-honest-current-status)

**Part II — Technical Deep Dive (CTO)**
8. [System Architecture](#️-system-architecture)
9. [Technology Choices and Rationales](#️-technology-choices-and-rationales)
10. [Data Flow: From Requirement to Disk](#-data-flow-from-requirement-to-disk)
11. [AI Integration](#-ai-integration)
12. [Security: Multi-Layered Defense](#️-security-multi-layered-defense)
13. [Quality, Testing, and Metrics](#-quality-testing-and-metrics)
14. [Development Methodology](#-development-methodology-human--ai-agent)
15. [Technical Debt and Limitations](#️-technical-debt-and-known-limitations)
16. [Roadmap](#️-roadmap)

---

# Part I — Executive Summary

## 🎯 At a Glance

|                     |                                                                                                                                                                                                                                                     |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What?**           | A browser-based tool that translates a text requirement or specification document (PDF/MD/TXT) into an interactive architecture diagram and further into database, API, and UI code.                                                                |
| **Who is it for?**  | Technical founders, software architects, team leads, and independent software developers.                                                                                                                                                             |
| **Problem**         | Between an idea and the first working code lie days of manual design, diagram drawing, and repetitive boilerplate coding — and typical AI tools produce code that nobody has approved at the architectural level.                                   |
| **Solution**        | A three-*quality gate* (Data Gate) pipeline: **data model → APIs → UI**. Every stage is visually inspectable, and every disk write requires human approval line by line.                                                                            |
| **Differentiator**  | *Human-in-the-loop* safety, zero vendor lock-in (the code belongs to the user), and works even without an AI API key.                                                                                                                               |
| **Maturity**        | Alpha. The visual canvas, AI Co-Pilot, and safe disk writes are stable; code generation gates are in field testing.                                                                                                                                 |
| **Scale**           | ~15,300 lines of TypeScript, 83 automated tests (19 suites), OWASP Top 10 audited, 0 TypeScript and lint errors.                                                                                                                                    |

---

## 🧩 The Problem We Solve

Every new software project starts the same way — and with the same costs:

1. **Requirements and technical implementation speak different languages.** The business writes "we need a customer portal with billing." The developer needs a data model, APIs, authentication, and a component structure. Performing this translation is slow, expensive, and prone to misunderstandings.
2. **Architecture lives in people's heads.** Diagrams are drawn in separate tools, become outdated after the first change, and generate no code.
3. **Boilerplate eats up expert time.** Database schemas, CRUD APIs, validations, and admin views are structurally almost identical from project to project — yet a senior developer writes them over and over again.
4. **AI coding tools solve the wrong problem.** They quickly produce *code*, but not *architecture*. The result is often a codebase whose structure nobody intentionally designed, and changes written directly to files without inspection.

> **Core Insight:** The bottleneck is not writing code — it is *deciding on the right structure and translating it into code in a controlled way*.

---

## 💡 The Solution

Agentic Architect puts **architecture** ahead of code and the **human** above the AI.

```mermaid
graph TD
    A["1. Requirements & Architecture<br/>📝 Input · 🎨 Visual Diagram"] --> B["2. Code Quality Gates<br/>🗄️ Data Model · 🔌 API · 🖼️ UI"]
    B --> C["3. Safe Delivery<br/>✅ Diff Approval · 💾 To Disk"]
```


1. **Input** — The user writes an idea freely or drops in a specification document.
2. **Visual Architecture** — The AI structures requirements into four tiers (client → API gateway → services → data) on an interactive canvas. Architecture can be edited conversationally: *"Add a Redis cache"* — and the diagram updates in real time.
3. **Quality Gates** — From the approved architecture, a database schema, validated APIs, and UI components are generated step by step. Each gate is a separate inspection checkpoint.
4. **Safe Handover** — Nothing is written blindly. The user sees every change at the line level, existing files are automatically backed up, and writes are restricted to the permitted project folder.

In addition, the tool includes built-in **security and optimization auditing** with scorecards, as well as diagram export to PNG, SVG, and Mermaid formats for documentation.

---

## 🏢 Business Value

| Value Area                                                 | What It Means in Practice                                                                                                                                                                   |
| :--------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **⏱️ Faster Idea → Prototype**                             | An architecture draft and the first code scaffold emerge in the same session, not in a multi-week planning cycle. Ideas can be validated before committing a large budget.                 |
| **🗣️ Shared Language Between Business and Tech**           | A visual diagram is understandable to non-technical stakeholders as well. Misunderstandings surface in the diagram — not in production.                                                     |
| **🛡️ Governed AI Usage**                                   | The organization gains AI productivity benefits without the risk of uncontrolled changes: diff preview, backups, and path containment are enabled by default.                                 |
| **🔓 Zero Vendor Lock-In**                                 | The generated code is standard Next.js, Prisma, and React code in the user's own repo. No closed platform, no monthly fee to run the code.                                                  |
| **📐 Consistent Quality**                                  | Generated APIs follow the same conventions every time (Zod validation, uniform error formats), reducing code review overhead.                                                               |
| **💰 Predictable Costs**                                   | AI calls are routed via OpenRouter to cost-effective models, and the tool also operates on a fallback system with zero API costs.                                                           |

---

## 👤 Value for the Individual User

- **Architect / Team Lead** — Quickly turns thoughts into a visible, shareable diagram that can be exported directly to documentation (Mermaid/SVG). Can ask the AI to audit an individual component or the entire system.
- **Technical Founder** — Goes from idea to a working scaffold without a team and receives a justified technology recommendation at the same time: a lightweight app avoids an unnecessary database, while a heavy SaaS gets PostgreSQL, payments, and email.
- **Solo Developer** — Routine code (schemas, CRUD, forms) is generated; time is freed up for business logic. The diff view keeps the developer aware of everything entering their codebase.
- **All Users** — Security is built in: the tool cannot write to system directories, the user home root, or outside the permitted project folder.

---

## 🔍 Why This Approach Is Different

|                                                 | Typical AI Code Assistant | No-code / Low-code Platform | **Agentic Architect** |
| :---------------------------------------------- | :-----------------------: | :-------------------------: | :-------------------: |
| Starts from architecture, not line-level code   |             ❌             |              🟡              |           ✅           |
| Visual, editable system diagram                 |             ❌             |              ✅              |           ✅           |
| Produces standard, ownable source code          |             ✅             |              ❌              |           ✅           |
| Human approves every file modification          |             🟡             |              —              |           ✅           |
| Automatic backups before overwriting            |             ❌             |              —              |           ✅           |
| Works without an AI API key                     |             ❌             |              ✅              |           ✅           |
| Built-in security auditing                      |             ❌             |              🟡              |           ✅           |

> **Philosophy:** The tool is built to *scale expert work*, not replace technical understanding. AI proposes — the human decides.

---

## 📊 Honest Current Status

The project is in **active alpha**. This is a deliberate choice: the core architecture and security mechanisms were built and tested first, and code generation is being stabilized on real projects.

| Area                                            |   Maturity   | Note                                                  |
| :---------------------------------------------- | :----------: | :---------------------------------------------------- |
| Visual architecture canvas                      |   🟢 Stable  | 4-tier automatic layout, animated connections         |
| AI Co-Pilot (streaming chat)                    |   🟢 Stable  | Modifying architecture in natural language            |
| Safe disk writes, diff, and backups             |   🟢 Stable  | Verified with unit and security tests                 |
| Gates 1–3 (data model, API, UI)                 |   🟡 Alpha   | Functional; in field testing on real projects         |
| Direct Co-Pilot ↔ gates synchronization         | ⚪ Planned   | Next development step                                 |

**Verified Use Case:** The tool was used to generate and audit the data model and APIs of a separate *PulseDesk* project (PostgreSQL, sessions, role-based access control). The built-in audit awarded the result **Grade A (95/100)** with 0 critical findings.

---
---

# Part II — Technical Deep Dive

## 🏛️ System Architecture

The application is a single Next.js 16 App Router codebase where frontend and backend share types. Business logic is isolated into framework-agnostic modules (`architecture-agent.ts`, `codegen.ts`, `smart-templates.ts`, `path-security.ts`), minimizing Next.js coupling.

```mermaid
graph TD
    User(["👤 User / Architect"]) --> Client["🖥️ Client Layer — React 19 & Tailwind<br/>Architecture Canvas · Node Inspector · Co-Pilot Chat · Diff Preview"]
    Client --> Server["⚙️ Server Layer — Next.js 16 Server Actions<br/>/api/chat · Codegen · File Parser · Project CRUD · Auditing"]
    Server --> LLM["🧠 AI: OpenRouter (GPT-4o) + Deterministic Fallbacks"]
    Server --> DB[("🗄️ Database: Prisma v7 + SQLite")]
    Server --> Guard["🛡️ Security Layer: Path Bounds & Allowlist"]
    Guard --> FS[("📁 User's Local Project Folder")]
```

### Core Modules

| Module                                   | Responsibility                                                                                            |
| :--------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| `src/agents/architecture-agent.ts`       | Parsing requirements into a structured node/edge graph, generating descriptions, keyless fallback system  |
| `src/app/actions/codegen.ts`             | Orchestrating Gates 1–3: LLM generation, fallback system, disk writes                                     |
| `src/lib/codegen/smart-templates.ts`     | Deterministic generators for Prisma schemas, Route Handlers, and React components                         |
| `src/lib/path-security.ts`               | Target path validation, system directory blocking, allowlist, path traversal protection                   |
| `src/lib/diff.ts`                         | LCS-based line-level diff computation for preview                                                         |
| `src/components/playground-workspace.tsx`| Workspace state orchestration; tabs split into `workspace/` subcomponents                                 |
| `src/lib/mermaid-export.ts`              | Pure, deterministic diagram → Mermaid converter with sanitization                                         |

---

## ⚙️ Technology Choices and Rationales

Choices are documented as an Architectural Decision Record (ADR-0001: Core Technology Stack Selection), which compared three alternatives (Next.js + Prisma + SQLite, Vite + Express + MongoDB, Remix + Drizzle + PostgreSQL).

| Layer          | Technology                    | Why This Choice                                                                                                      |
| :------------- | :---------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| **Framework**  | Next.js 16 (App Router)       | Server Actions remove the need for a separate API server; a single `npm run dev` starts the entire system            |
| **UI**         | React 19 + Tailwind CSS v4    | Concurrent Mode for smooth canvas rendering; design tokens in `STYLE_GUIDE.md`                                       |
| **Canvas**     | `@xyflow/react` v12           | Mature, React 19-compatible graph engine with custom nodes                                                           |
| **AI**         | Vercel AI SDK v7 + OpenRouter | Production-grade streaming (`streamText`, `useChat`, tool calling); model switching without SDK changes              |
| **Data**       | Prisma v7 + libSQL (SQLite)   | Zero local infrastructure; migration to PostgreSQL / Turso requires only changing the adapter and `DATABASE_URL`     |
| **Validation** | Zod v4                        | One schema shared across Server Actions, AI tool calls, and canvas validation                                        |
| **Testing**    | Vitest v5 + Testing Library   | Same TypeScript environment as the application; no separate Babel configuration                                      |

**Deliberately Accepted Trade-offs** (from ADR):
- *SQLite does not scale to multi-user workloads* → local developer tool in MVP phase; PostgreSQL path ready.
- *Next.js coupling in streaming* → core logic isolated into framework-independent files.
- *30 s Edge timeout* → fast default model (`gpt-4o-mini`), `maxDuration` configured.

---

## 🔄 Data Flow: From Requirement to Disk

The progression of a requirement from the user to code on the filesystem occurs in a controlled five-step pipeline:

| Step                   | What Happens                                                                                                |
| :--------------------- | :---------------------------------------------------------------------------------------------------------- |
| **1. Input**           | `parseFileAction()` extracts plain text from a PDF/MD/TXT file                                              |
| **2. Architecture**    | LLM returns a graph, which is validated against a Zod schema before rendering on the canvas                 |
| **3. Code Generation** | Graph + requirement sent to LLM; if LLM does not respond, `smart-templates.ts` generates code deterministically |
| **4. Approval**        | User inspects the line-level diff and approves the change                                                   |
| **5. Write**           | Target + allowlist + containment verified, backup saved to `.agentic-backup/`, then written to disk         |

---

## 🧠 AI Integration

- **Streaming First** — Co-Pilot uses AI SDK 7's SSE streaming (`sendMessage`), and long syntheses are visualized with a 3-stage progress HUD. The user never stares at a blank screen.
- **Structured Outputs** — Architecture produced by the LLM is validated against a Zod schema before reaching the canvas. Invalid output cannot break the UI.
- **Graceful Degradation** — Every AI feature has a deterministic fallback (`generateSmartPromptArchitecture`, `smart-templates.ts`). The app is fully demoable without an API key, and fallbacks are unit-testable.
- **Model Neutrality** — OpenRouter serves as the gateway; switching models (GPT, Claude, Gemini) is a configuration change, not a code change.
- **Context-Aware Tech Stack Inference** — `inferTechStackAndEnv` classifies the project as lightweight, standard, or heavy SaaS and generates `.env.local.example` with precise instructions for obtaining keys.
- **Token Savings** — Saved audit reports open from disk or cache (~2 ms, 0 tokens); a new LLM audit runs only when explicitly requested.

---

## 🛡️ Security: Multi-Layered Defense

Because the tool writes to the user's filesystem, security is designed in layers. Every layer is independently tested.

| Layer                     | Mechanism                                                                                                     | Implementation                             |
| :------------------------ | :------------------------------------------------------------------------------------------------------------ | :----------------------------------------- |
| **1. Target Directory**   | Drive root, user home directory, and system directories (`Windows`, `System32`, `/etc`, `/usr` …) blocked   | `validateProjectTargetPath()`              |
| **2. File Path**          | Hardcoded allowlist of permitted write targets                                                                | `ALLOWED_WRITE_PATHS`                      |
| **3. Containment**        | `path.resolve` + `path.relative` check prevents `..` traversal                                                | `validateProjectFileWritePath()`           |
| **4. Human Approval**     | Line-level diff preview and confirmation dialog before every write                                            | `DiffPreviewDialog`, `ConfirmActionDialog` |
| **5. Recoverability**     | Timestamped backup before overwriting                                                                         | `.agentic-backup/`                         |
| **6. Inputs**             | Zod validation on all API routes; MIME verification for files                                                 | `/api/chat`, `file-parser.ts`              |
| **7. Secrets**            | API keys strictly server-side in `.env.local`; no `NEXT_PUBLIC_` leaks                                        | Verified via scan                          |
| **8. HTTP**               | CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`                     | `next.config.ts`                           |

**Vulnerability Management:** Next.js was upgraded to 16.3.5, patching 1 critical and 10 high-severity CVEs (SSRF, RCE, middleware bypass). The remaining 4 advisories only affect Prisma CLI's development toolchain (`mysql2`), which is not executed at runtime — the risk has been analyzed and documented (`SECURITY_AUDIT.md`).

---

## 🧪 Quality, Testing, and Metrics

| Metric                           | Result                                                                                                        |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **Unit & Security Tests**        | 83 tests, 19 test suites, 100% pass rate (Vitest)                                                             |
| **Type Safety**                  | TypeScript strict, `tsc --noEmit` → 0 errors                                                                  |
| **Static Analysis**              | `npm run lint` → 0 errors, 0 warnings                                                                         |
| **Production Build**             | Turbopack build ~16 s, 6 routes prerendered without hydration errors                                          |
| **Accessibility**                | Radix UI dialogs (`DialogTitle`/`DialogDescription`), visible focus indicators, high-contrast theme           |
| **Codebase**                     | ~15,300 lines of TypeScript, 52 commits                                                                       |

**Test coverage focuses on high-risk areas:** path security and path traversal, document parsing, architecture engine tiering, API and UI code generation, tech stack inference, Mermaid export, audit report caching, project isolation, native folder browser, and performance optimizations (**83 unit tests, 19 test suites, 100% pass rate**).

**Refactoring is part of the process:** Monolithic files were split into modular units (`playground-workspace.tsx` ~1,330 → 759 lines, `audit.ts` 768 → 185 lines, `handover.ts` 757 → 266 lines, `codegen.ts` 1,060 → 460 lines) and extracted into pure hooks, services, and the `canvas-topology.ts` module.

---

## 🤝 Development Methodology: Human + AI Agent

This project follows a development model where an expert guides an AI agent through a structured process.

- **Single Source of Truth** — Requirements, architecture, style guide, security audit, and status live in the version-controlled `.agents/blueprint/` directory (`PRD.md`, `ARCHITECTURE.md`, `PROJECT_STATUS.md`).
- **Decisions Are Documented** — Architecture decisions in ADR format, development history in `DEV_LOG.md`, defects with root cause analyses in `KNOWN_BUGS.md`.
- **Repeatable Workflows** — 21 specialized agent skills (UI, API, database, security, testing, performance, CI/CD, documentation) exposed as slash commands with uniform quality criteria and error-handling protocols.
- **Cross-Session Memory** — The `/save` and `/resume` protocol preserves context and minimizes token consumption.

> The system is designed to demonstrate how an AI-assisted development process can be standardized, audited, and governed transparently as part of professional software engineering.

---

## ⚠️ Technical Debt and Known Limitations

An honest list is part of professional delivery:

| Item                          | Priority   | Status and Plan                                                                                                                                                                   |
| :---------------------------- | :--------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Co-Pilot ↔ Gates Bridge**   |    High    | Co-Pilot's remediation plan does not yet propagate automatically to gate generators. Solution: `update_gate_code` tool or feeding the audit report into generation context.       |
| **E2E Tests**                 |   Medium   | Unit tests cover logic; Playwright user-journey tests are planned.                                                                                                                |
| **CSP Hardening**             |    Low     | `'unsafe-inline'`/`'unsafe-eval'` permitted for the canvas; nonce/SRI model before strict multi-tenant production deployment.                                                     |
| **Multi-Tenancy**             | Low (MVP)  | Local single-user tool; authentication and PostgreSQL prior to SaaS launch.                                                                                                       |
| **Prisma CLI CVEs**           | Monitored  | No runtime impact; tracking Prisma v7 updates.                                                                                                                                    |

---

## 🗺️ Roadmap

The current MVP covers an estimated **65–70%** of the long-term vision (Product Vision / Future Vision).

| ✅ Implemented (MVP)              | 🔜 Next Phase             | 🔭 Vision                                          |
| :-------------------------------- | :------------------------ | :------------------------------------------------- |
| Visual architecture canvas        | Co-Pilot ↔ gates bridge   | LangGraph orchestration and human checkpoints      |
| AI Co-Pilot (streaming)           | Playwright E2E tests      | Autonomous test → fix loop                         |
| Gates 1–3 (DB, API, UI)           | Multi-file input          | Sandpack / WebContainer preview                    |
| Safe disk writes                  |                           | AWS SQS + Lambda scaling                           |
| Auditing and diagram export       |                           | Cost-optimized model routing                       |

**Long-term goal:** an autonomous development platform where the agent executes an *implement → validate → iterate → hand over* loop and passes a feature for expert approval only after all quality gates have passed. The delivery model is source code handover — the client owns the produced software outright and can run it in their own cloud environment.

---

## 📬 More Information & Links

| Resource                      | Description / Location                                                     |
| :---------------------------- | :------------------------------------------------------------------------- |
| Documentation Hub (Index)     | [docs/README.md](./README.md) (Recommended reading order & role guides)    |
| Master Executive Brief        | [01-master-brief-agentic-suite.md](./01-master-brief-agentic-suite.md) (Strategic master document: Part 1 + Part 2) |
| Development System & Methodology | [02-part1-agentic-development-system.md](./02-part1-agentic-development-system.md) (Part 1: Engineering standards & engine) |
| Architecture Decisions (ADR)  | [docs/adr/](./adr/README.md) (ADR-0001: Technology stack selection)        |
| Security Audit                | [.agents/blueprint/SECURITY_AUDIT.md](../.agents/blueprint/SECURITY_AUDIT.md) (OWASP Top 10 audit) |
| Source Code & Technical README| [github.com/Samrude1/Agentic-Architect](https://github.com/Samrude1/Agentic-Architect) |

---

## 🏛️ Documentation Series Overview

```text
┌────────────────────────────────────────────────────────────────────────────────────────────┐
│  AGENTIC ENGINEERING SUITE — PUBLICATION SERIES                                            │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│  [01] Agentic Engineering Suite — Master Executive Brief                                   │
│       Unit economics, quality gates, value proposition, technology matrix (CEO/CTO/Board)  │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│  [02] Part 1 — Agentic Fullstack Development System (Development Engine)                   │
│       21 agent skills, cognitive memory, OWASP security, quality loop (CTO/Lead)           │
├────────────────────────────────────────────────────────────────────────────────────────────┤
│  [03] Part 2 — Agentic Architect [THIS DOCUMENT]                                           │
│       4-tier interactive canvas, 3x data gates, safe disk writes (CTO/Product)             │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

*Agentic Architect &nbsp;·&nbsp; Part of Agentic Engineering Suite &nbsp;·&nbsp; Architecture & Implementation: **Sami Rautanen** ([samirautanen.fi](https://samirautanen.fi)) &nbsp;·&nbsp; License: MIT*
