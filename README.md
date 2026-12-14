# Agentic Architect 🏛️

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)](https://github.com/Samrude1/Agentic-Architect)
[![Status](https://img.shields.io/badge/Status-Production--Ready%20Architecture-emerald.svg)](https://github.com/Samrude1/Agentic-Architect)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-83%20Passing%20(100%25)-brightgreen.svg)](./tests/)
[![Security](https://img.shields.io/badge/Security-OWASP%20Grade%20A-brightgreen.svg)](./.agents/blueprint/SECURITY_AUDIT.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

> **The Deterministic AI Architecture & Code Generation Platform** for software architects, technical founders, and solo developers. Transforms plain-language requirements and PRDs into interactive 4-tier system diagrams, Prisma schemas, Next.js API routes, and React 19 UI components through strict human-in-the-loop quality gates.

---

### 📑 Executive & Strategic Documentation
> See the full documentation reading order and role-based guides: **[📚 docs/README.md](docs/README.md)**

- 🏛️ **[01 — Master Executive Brief](docs/01-master-brief-agentic-suite.md)** — Strategic overview: Agentic Engineering Suite (Part 1 + Part 2), value proposition, ROI, and roadmap.
- 📘 **[02 — Part 1: Development System Report](docs/02-part1-agentic-development-system.md)** — Technical report: Cognitive development engine, 13 core agent skills (`.agents/skills/`), memory protocol, and OWASP Shift-Left.
- 📗 **[03 — Part 2: Agentic Architect Platform Report](docs/03-part2-agentic-architect-platform.md)** — Technical report: Visual 4-tier canvas, 3 Data Gates, and safe disk writing.
- 🛡️ **[Security Audit Report](.agents/blueprint/SECURITY_AUDIT.md)** — OWASP Top 10 compliance (Grade A: 95/100), sandbox path containment, and zero critical CVEs.

---

> [!NOTE]
> **Deterministic AI vs. "Vibe Coding"**: Unlike unconstrained LLM generators that cause architectural drift and security vulnerabilities, Agentic Architect strictly enforces **3 Quality Gates (Data Gates)**, typed Zod validation, line-by-line Diff inspection, and sandboxed path containment before any code touches the filesystem.

---

## 💡 How It Works

Open the Playground, paste a product requirement or drop a spec document (`.pdf`, `.txt`, `.md`), and watch the AI Co-Pilot generate a live 4-tier visual architecture diagram in real time. Click any node to inspect, edit, or audit it with AI, then progress step by step from database schema to API routes, React UI, and a turnkey `.zip` project package.

---

## ✨ Key Features

### 🎨 Visual Canvas & AI Co-Pilot
- **🧠 AI Architecture Generation**: Paste a prompt or drop a spec document (`.pdf`, `.txt`, `.md`, up to 10 MB) to automatically persist a new project and generate a structured 4-tier architecture diagram (Client → API Gateway → Services → Data).
- **💬 Streaming Co-Pilot AI Chat**: An embedded streaming assistant (powered by Vercel AI SDK + OpenRouter) lets you iterate on the architecture in natural language — e.g., *"Add a Redis cache layer"* updates the canvas live.
- **🌉 Live Workspace Bridge (Human ⟷ Agent)**: Bi-directional state awareness between the workspace (Canvas & Gates) and Co-Pilot. The AI reads active tabs, staged code, and audit scores, and directly stages updates into Data Gates.
- **🧭 Real-Time Topology Awareness & Resilience**: Co-Pilot receives live source-to-target connection graphs (`[Source] --[edge]--> [Target]`), eliminating passive guessing. Partial node edits merge cleanly into existing canvas nodes with position guards.
- **🔍 Node Inspector & AI Audit**: Click any canvas node to edit its title and tech tags, read AI-generated descriptions, or trigger per-node architecture audits.

### 🚪 3 Data Gates & Turnkey Handover
- **📢 Guided Gate Progression**: Single-action priority per state, clear step banners (`Step 1/3`, `2/3`, `3/3`), dynamic header badges (`⚡ Pending Save` vs `✓ Ready`), and sequential next-step buttons.
- **🗄️ Data Gate 1 — Prisma Schema Generator**: Converts the visual architecture graph into a syntactically valid SQLite `schema.prisma` file and writes it to your target project folder.
- **🔌 Data Gate 2 — API Code Generator**: Generates production-ready Next.js Route Handlers and Server Actions with Zod validation schemas.
- **🖼️ Data Gate 3 — UI Component Generator**: Produces React 19 + Tailwind CSS feature components with KPI cards, search filtering, and a Master-Detail modal.
- **📦 Turnkey Project Handover & Zero-Config Packaging (.ZIP)**: Packages an independent, ready-to-run Next.js 16 App Router codebase (`.zip` download or local folder scaffold) with pre-configured SQLite `.env` (`DATABASE_URL="file:./dev.db"`), shared TypeScript contracts (`src/types/index.ts`), and single-command startup (`npm run setup`).

### 🛡️ Safety, Diffing & Quality
- **🛡️ Two-Step Safe Disk Writer & Diff Preview**: Zero blind overwrites — every file write triggers an interactive line-by-line Diff modal (`+` additions, `-` deletions) for user approval before touching disk.
- **📦 Automatic Safety Backups (`.agentic-backup/`)**: Before overwriting existing files, a timestamped snapshot is automatically created under `.agentic-backup/`.
- **🔒 Path Sandboxing & Bounds Security**: Server-side path allowlists, canonical containment checks, validated audit cache IDs (`resolveSafeAuditCachePath`), and strict `/api/chat` Zod payload validation prevent path traversal beyond the selected Homebase directory.
- **🔒 Quality Suite**: Built-in one-click deterministic OWASP Security Check and Code Optimization audit with an interactive scorecard modal.
- **📁 Native OS Folder Picker**: One-click Explorer (Windows), Finder (macOS), or Zenity (Linux) folder browser next to the Project Homebase input with path-security validation.
- **📤 Multi-Format Export & Persistence**: Export the canvas to PNG (2× retina), SVG, or Mermaid.js (`.mmd` / `.md`), and manage projects in a local SQLite database.

---

## 🛠️ Tech Stack

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | SSR, routing, Server Actions, API routes |
| **UI Library** | React 19 | Component model, Concurrent Mode |
| **Styling** | Tailwind CSS v4 | Dark-mode design system (`@theme inline` + OKLCH) |
| **Canvas** | `@xyflow/react` v12 | Interactive visual architecture diagram engine |
| **AI / LLM** | Vercel AI SDK v7 + OpenRouter | Streaming chat co-pilot, structured tool calling |
| **Database ORM** | Prisma v7 + libSQL (SQLite) | Local project persistence schema |
| **Validation** | Zod v4 | End-to-end type-safe payload validation |
| **PDF Parsing** | `pdf-parse` v2 | Spec document ingestion from `.pdf` files |
| **Testing** | Vitest v5 + Testing Library | **83 unit & security tests (19 suites, 100% pass)** |
| **Language** | TypeScript (strict) | Full type safety across frontend and backend |

---

## 📋 Prerequisites

Ensure the following are installed on your local machine:

- **Node.js**: `v20.x` or higher
- **npm**: `v10+`
- **OpenRouter API Key** *(optional)*: Required for live AI features ([openrouter.ai](https://openrouter.ai/)). Without this key, the app runs in **Smart Fallback mode**.

---

## 🚀 Quick Start

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Samrude1/Agentic-Architect.git
   cd Agentic-Architect
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Update the values according to the [Environment Variables](#-environment-variables) section below.

4. **Initialize the database:**
   ```bash
   npx prisma migrate dev
   ```

5. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | ✅ Yes | `file:./dev.db` | SQLite database file path via Prisma libSQL adapter |
| `OPENROUTER_API_KEY` | ⚪ Optional | — | OpenRouter API key for live AI features ([openrouter.ai/keys](https://openrouter.ai/keys)). Without this key, the app runs in **Smart Fallback mode** (pre-built diagrams, no live LLM). |

> **Security Note**: Never commit `.env.local` to version control. It is listed in `.gitignore` by default.

---

## 📜 Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Starts Next.js dev server with hot reload on `localhost:3000` |
| `build` | `npm run build` | Produces optimized production build |
| `start` | `npm run start` | Runs the production server locally |
| `lint` | `npm run lint` | Runs ESLint static analysis across the codebase |
| `test` | `npm run test` | Runs Vitest unit & security test suite (**83 tests, 19 suites, 100% passing**) |
| `test:watch` | `npm run test:watch` | Runs Vitest in interactive watch mode |

---

## 🏛️ System Architecture

The application follows a clean 4-tier architecture:

```
User / Architect
    │
    ├── File Parser Action (pdf-parse)      ← Spec Document Ingestion
    ├── React Flow Architecture Canvas      ← Visual Diagram Engine
    ├── Node Detail Inspector & Editor      ← Live Node State Management
    ├── Chat Sidebar (Vercel AI SDK)        ← Co-Pilot Streaming (Human ⟷ Agent)
    │       └── /api/chat Route             ← Zod Payload Validation & Modular Engine
    │               ├── OpenRouter LLM & Tool Calling
    │               ├── Fallback Handlers   (src/lib/chat/fallback-handlers.ts)
    │               └── Remediation Templates (src/lib/codegen/remediation-templates.ts)
    ├── Codegen Server Actions
    │       ├── AI Prisma Schema Generator  ← Data Gate 1
    │       ├── API Route Handler Generator ← Data Gate 2
    │       ├── UI Component Generator      ← Data Gate 3
    │       └── Local File System Writer
    └── Project Management Actions
            └── SQLite Database (Prisma ORM)
```

For full details, refer to [.agents/blueprint/ARCHITECTURE.md](.agents/blueprint/ARCHITECTURE.md) and the [Architectural Decision Records](docs/adr/).

---

## 🚨 Operations & Troubleshooting

For deployment runbooks, emergency rollback procedures, and secret rotation steps, refer to [RUNBOOK.md](RUNBOOK.md).

---

## 🗺️ Roadmap & Maturity Status

| Component / Feature | Maturity | Current Status & Notes |
| :--- | :---: | :--- |
| **Visual Architecture Canvas** | 🟢 Stable | 4-tier React Flow layout, animated signals, custom node styles |
| **AI Co-Pilot Streaming** | 🟢 Stable | AI SDK 7 SSE streaming, quick-prompt chips, 3-step progress HUD |
| **Live Workspace Bridge** | 🟢 Stable | Real-time state bridge (Human ⟷ Agent), stage banners, topology awareness |
| **Safe Diff Preview & Sandboxing** | 🟢 Stable | LCS-diff verification, automatic `.agentic-backup/`, allowlists |
| **Data Gate 1: Prisma DB Schema** | 🟢 Stable | Schema generation, relations & sandboxed disk writer |
| **Data Gate 2: Next.js API Routes** | 🟢 Stable | Type-safe Route Handlers & Zod validation generation |
| **Data Gate 3: React 19 UI Dashboards** | 🟢 Stable | Feature dashboard components with Tailwind CSS |
| **Quality & Test Harness** | 🟢 Stable | 83/83 Vitest tests (19 suites) passing, OWASP Grade A (95/100) |
| **Automated End-to-End Tests** | ⚪ Planned | Full Playwright autonomous agent-in-the-loop repair cycle |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

*Built with ❤️ as a solo developer productivity tool. Designed to save architects hours of boilerplate planning and scaffold work.*
