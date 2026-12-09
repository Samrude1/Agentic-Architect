# Technical Architecture (ARCHITECTURE.md) - Agentic Architect

This document defines the system structure, data flow, agent engine, and module responsibilities for **Agentic Architect**.

---

## 1. System Architecture

```mermaid
graph TD
    User(["User / Architect"]) --> UI["Next.js App Router Frontend"]
    UI --> Upload["File Parser Action - pdf-parse"]
    UI --> Canvas["React Flow Architecture Canvas (xyflow)"]
    UI --> Inspector["Node Detail Inspector & Editor"]
    UI --> Chat["Chat Sidebar - Vercel AI SDK"]

    Chat --> Route["API Route: /api/chat"]
    Route --> AIEngine["Architecture Agent Engine - OpenRouter API"]

    UI --> CodeGen["Codegen Server Actions"]
    CodeGen --> SchemaGen["AI Prisma Schema Generator"]
    CodeGen --> DiskWriter["Local File System Writer"]

    UI --> ProjectActions["Project Management Actions"]
    ProjectActions --> DB[("SQLite Database via Prisma ORM")]
```

---

## 2. Directory Responsibilities

| Directory / File | Description & Purpose |
| :--- | :--- |
| `src/agents/architecture-agent.ts` | Autonomous AI prompt generation, system breakdown, node description auto-populator, fallback generator |
| `src/app/actions/codegen.ts` | AI Schema synthesis and direct filesystem persistence to `{targetPath}/prisma/schema.prisma` |
| `src/app/actions/file-parser.ts` | Multi-format spec document parsing (`pdf-parse` integration) |
| `src/app/actions/project.ts` | CRUD operations for persistent SQLite projects (`Project` entity) |
| `src/app/api/chat/route.ts` | Vercel AI SDK Co-Pilot stream endpoint backed by OpenRouter LLMs |
| `src/components/architecture-canvas.tsx` | Visual diagram canvas built on `@xyflow/react`, tier auto-layout calculation, animated edge signals |
| `src/components/playground-workspace.tsx` | Main interactive state orchestrator (Canvas + Inspector + Chat Sidebar + Schema/API/UI Gates) |
| `src/components/workspace/workspace-header.tsx` | Responsive header toolbar with compact tabs, adaptive tools dropdown, and save button |
| `src/components/workspace/workspace-status-banners.tsx` | Live background banners for optimization audits, security audits, and Co-Pilot gate updates |
| `src/components/workspace/agent-working-hud.tsx` | Animated 3-phase AI synthesis progress HUD overlay |
| `src/components/workspace/completion-banner.tsx` | Architecture completion banner with direct Gate 1 transition CTA |
| `src/hooks/use-workspace-audits.ts` | Custom React hook managing cached security reports and optimization audit state |
| `src/hooks/use-disk-diff-writer.ts` | Custom React hook managing diff previews, safe local disk writes, and `.agentic-backup/` snapshots |
| `src/lib/canvas-topology.ts` | Pure React Flow graph topology utilities (`sanitizeEdges`, `generateFallbackEdges`, `mergeArchitectureNodes`) |
| `src/lib/audit/audit-engines.ts` | Deterministic OWASP security and codebase optimization evaluation engines |
| `src/lib/audit/audit-markdown.ts` | Bidirectional Markdown serializer/deserializer for `SECURITY_AUDIT.md` and `OPTIMIZATION_REPORT.md` |
| `src/lib/codegen/scaffold-templates.ts` | Pure Next.js 15 App Router scaffold & `src/types/index.ts` contract template generator |
| `src/components/diff-preview-dialog.tsx` | Visual line-by-line diff preview modal with safe write & backup confirmation |
| `src/components/node-inspector.tsx` | Slide-over inspector for node titles, tags, AI descriptions, and single-node AI audits |
| `src/components/idea-input-form.tsx` | Entry point form for prompts & document dropzone |
| `src/components/code-viewer.tsx` | Code display component with syntax highlighting and one-click copy |
| `src/lib/codegen/smart-templates.ts` | Extracted template generators for Prisma schemas, API route handlers, and React 19 UI |
| `src/lib/path-security.ts` | Safe filesystem path validation, Homebase bounds verification, and traversal defense |
| `src/lib/diff.ts` | LCS-based line-by-line diff calculation for code comparison |
| `src/lib/prisma.ts` | Prisma client instantiation with libSQL SQLite adapter support |
| `prisma/schema.prisma` | Application metadata storage schema |

---

## 3. Data & State Flow

1. **Input Phase**: User enters prompt or drops a spec file (`.pdf`, `.txt`, `.md`). `file-parser.ts` extracts raw text.
2. **Architecture Generation**: `architecture-agent.ts` parses requirements into structured JSON containing nodes (Client, API Gateway, Service, Database) and connecting directional edges.
3. **Canvas Visualization**: `@xyflow/react` computes node positions across 4 horizontal layout tiers.
4. **Node Editing & Audit**: User modifies node state or invokes AI node audits; state syncs immediately across canvas and inspector.
5. **Schema Synthesis**: `codegen.ts` converts full node/edge architecture graph into a Prisma SQLite database schema.
6. **Disk Persistence**: User specifies local `targetPath` and clicks write; `codegen.ts` writes directly to disk.

---

## 4. Key Security & Quality Guidelines

1. **Environment Security**: Keep `OPENROUTER_API_KEY` server-side in `.env.local` (ensure `.env` with actual keys is not committed to public VCS).
2. **Path Sanitization**: Validate all `targetPath` arguments in `codegen.ts` to prevent path traversal attacks.
3. **Strict Validation**: Use Zod schemas for all client payload validation in Server Actions and API endpoints.
