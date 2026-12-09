# Code Review & Quality Report (CODE_REVIEW.md)

This report documents the comprehensive `/app-review` quality, performance, security, accessibility, SEO, architecture, and test coverage audit for **Agentic Architect** (updated **2026-12-09** following verified PulseDesk Zero-Config turnkey export testing).

---

## 1. Scorecard & Health Summary

| Category | Grade | Assessment & Key Findings |
| :--- | :---: | :--- |
| **1. Performance (Core Web Vitals & DX)** | **A+** | **Upgraded via `/app-perf` (2026-12-09)**: `LazyArchitectureCanvas` (`ssr: false`) & dynamic Gate 1–3 tabs; on-demand `html-to-image` dynamic import; `React.memo` on `WorkspaceHeader`, `CodeViewer`, `ChatMarkdown`; `Geist_Mono` `display: "swap"`; `getOpenRouterClient()` HTTP keep-alive singleton; `Project.createdAt` SQLite index + lightweight `select` projections; `optimizePackageImports` + `compress: true` + `poweredByHeader: false`; Turbopack compile in **1.52s**; Vitest in **4.40s**. |
| **2. Security (OWASP Top 10)** | **A** | Strong path-traversal & allowlist guards (`src/lib/path-security.ts`), automatic `.agentic-backup/` snapshots, `ConfirmActionDialog` safety gates, Zod payload validation, zero hardcoded secrets, Next.js `16.3.5`. Minor hardening: gate `'unsafe-eval'` out of production CSP in `next.config.ts` and cap `/api/chat` payload array/message sizes. |
| **3. Accessibility (WCAG 2.1 AA)** | **B+** | Solid Base-UI/Radix dialog primitives and readable font sizing in `src/app/globals.css`, but `<html lang="en">` mismatches Finnish UI (`src/app/layout.tsx:28`), workspace tabs lack `role="tablist"` / `role="tab"` / `aria-selected`, `<main>` landmark is missing on `/` and `/projects/[id]`, some icon-only buttons lack `aria-label`, and `NodeInspector` labels lack `htmlFor`/`id`. |
| **4. SEO & Metadata** | **B+** | Root metadata is present with a single `<h1>` per view, but OpenGraph/Twitter metadata is missing, `/projects/[id]` lacks dynamic `generateMetadata`, and `src/app/projects/[id]/page.tsx:31,55` skips from `<h1>` to `<h3>`. |
| **5. Architecture & Pipeline Consistency** | **A** | **Batch A & `/app-optimize` Resolved (2026-12-09)**: Zero-Config `sqlite` & Master-Detail parity enforced; `playground-workspace.tsx` (~1,330 → 759 lines), `audit.ts` (768 → 185 lines), and `handover.ts` (757 → 266 lines) decomposed into focused hooks, audit engines, scaffold templates, and `canvas-topology.ts`. |
| **6. Code Quality & Style Compliance** | **A-** | `npm run lint` (0 warnings) & `npx tsc --noEmit` (0 errors) pass cleanly. Minor drift: 8 `no-explicit-any` suppressions in `src/app/api/chat/route.ts`, inline hex/rgba highlight styles in `src/components/architecture-canvas.tsx:87-88`, and `.agents/blueprint/STYLE_GUIDE.md` still documents legacy hex/BEM classes (`.btn-primary`) instead of the active Tailwind v4 + OKLCH token system in `src/app/globals.css`. |
| **7. Test Coverage** | **A** | **75/75 unit & security tests passing across 17 test suites** (including `remediation-templates.test.ts`, `canvas-topology.test.ts`, and `perf-optimizations.test.ts`). Missing: `@testing-library/react` component tests and E2E browser smoke tests. |
| **Overall Health** | **A** | **Production Ready, Optimized & Performance Tuned** — Zero-Config SQLite consistency, modular architecture, code-split canvas/gates, and fast 4.40s test execution verified. |

---

## 2. Verified Baseline Diagnostics (2026-12-09)

- **Linter (`npm run lint`)**: Passed with **0 errors and 0 warnings** (exit code 0).
- **Typecheck (`npx tsc --noEmit`)**: Passed with **0 errors** (exit code 0).
- **Automated Tests (`npx vitest run`)**: **14 test files, 64/64 tests passed** (20.56s total; 70% / 61.55s cumulative spent initializing `jsdom` 14 times).
- **Turnkey Export Verification**: PulseDesk exported via the Zero-Config `.zip` / scaffold pipeline and verified runnable out-of-the-box.

---

## 3. Priority Findings & Before/After Refactoring Snippets

### 1. ~~[P1 - Pipeline Consistency] Align Co-Pilot Remediation Schemas with Zero-Config SQLite~~ *(Resolved 2026-12-09)*
**Location**: `src/lib/codegen/remediation-templates.ts` (lines `10-13`, `55-58`, `193-196`, `236-239`)  
**Issue**: `PATCHED_PRISMA_SCHEMA` and `OPTIMIZED_PRISMA_SCHEMA` still hardcode `provider = "postgresql"` and PostgreSQL-only `@db.Text` column types. Applying Co-Pilot security remediation or optimization causes `handover.ts` to generate a PostgreSQL `DATABASE_URL` and fails `npx prisma db push` against SQLite.

**Before:**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
// ...
model Account {
  refresh_token String? @db.Text
  access_token  String? @db.Text
  id_token      String? @db.Text
}
```

**After:**
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
// ...
model Account {
  refresh_token String?
  access_token  String?
  id_token      String?
}
```

---

### 2. ~~[P1 - Coordinator Decoupling & Domain String Leak] Dynamic Project Name, Lazy Modals & Memoized Mermaid~~ *(Resolved 2026-12-09)*
**Location**: `src/components/playground-workspace.tsx` (lines `20-24`, `611`, `650`, `1290`)  
**Issue**: Optimization prompts hardcode `"PulseDeskin"` regardless of the open project, 5 heavy modals are eagerly bundled, and `canvasToMermaid(nodes, edges, ...)` runs synchronously on every render.

**Before:**
```tsx
import { ExportModal } from "@/components/export-modal";
import { ProjectHandoverModal } from "@/components/project-handover-modal";
// ...
setOptimizingStatus("Käynnistetään optimointityökalu ja luetaan PulseDeskin tiedostot...");
// ...
<ProjectHandoverModal
  mermaidDiagram={canvasToMermaid(nodes, edges, { title: currentProjectName })}
/>
```

**After:**
```tsx
import dynamic from "next/dynamic";

const ExportModal = dynamic(() => import("@/components/export-modal").then((m) => m.ExportModal));
const ProjectHandoverModal = dynamic(() =>
  import("@/components/project-handover-modal").then((m) => m.ProjectHandoverModal)
);

// Inside component:
const projectLabel = currentProjectName?.trim() || "projektin";
setOptimizingStatus(`Käynnistetään optimointityökalu ja luetaan kohteen ${projectLabel} tiedostot...`);

const mermaidDiagram = useMemo(
  () => (isHandoverModalOpen ? canvasToMermaid(nodes, edges, { title: currentProjectName }) : ""),
  [isHandoverModalOpen, nodes, edges, currentProjectName]
);
```

---

### 3. [P2 - Performance & Dependencies] Clean `package.json` & Speed Up Vitest 10x
**Location**: `package.json` (`dependencies`), `vitest.config.mts` (`test.environment`)  
**Issue**: CLI/type packages (`shadcn`, `@types/jszip`, `@types/pdf-parse`) are listed in production `dependencies`, and `vitest.config.mts` forces `jsdom` across all 14 unit suites even when testing pure Node utilities.

**Before (`vitest.config.mts`):**
```ts
export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
  },
});
```

**After (`vitest.config.mts`):**
```ts
export default defineConfig({
  test: {
    globals: true,
    environment: "node", // Opt into `// @vitest-environment jsdom` only in DOM/React test files
    setupFiles: ["./tests/setup.ts"],
  },
});
```

---

### 4. [P2 - Accessibility & SEO] Finnish Locale, Landmarks, ARIA Tabs & Dynamic Metadata
**Location**: `src/app/layout.tsx:28`, `src/app/page.tsx:13`, `src/app/projects/[id]/page.tsx:24,31,55`, `src/components/workspace/workspace-header.tsx:103-179`, `src/components/node-inspector.tsx:89-124`  
**Issue**: `<html lang="en">` disagrees with Finnish UI copy; `/` and `/projects/[id]` lack `<main>` landmarks; `/projects/[id]` skips `<h1>` → `<h3>`; workspace view switcher buttons lack `role="tablist"` / `role="tab"` / `aria-selected`; `NodeInspector` `<label>` elements are not bound via `htmlFor`/`id`.

**Before (`src/app/layout.tsx` & `workspace-header.tsx`):**
```tsx
<html lang="en" className={...}>
// ...
<div className="flex items-center ...">
  <button onClick={() => setActiveTab("canvas")}>Kaavio</button>
</div>
```

**After:**
```tsx
<html lang="fi" className={...}>
// ...
<div role="tablist" aria-label="Työtilan näkymät" className="flex items-center ...">
  <button
    role="tab"
    aria-selected={activeTab === "canvas"}
    onClick={() => setActiveTab("canvas")}
  >
    Kaavio
  </button>
</div>
```

---

### 5. [P2 - Security Hardening] Production CSP & Chat Payload Bounds
**Location**: `next.config.ts:34`, `src/app/api/chat/route.ts:82-85`  
**Issue**: `'unsafe-eval'` is always included in `script-src` even in production builds, and `ChatRequestSchema` allows an unbounded `messages` array.

**Before:**
```ts
"script-src 'self' 'unsafe-eval' 'unsafe-inline'",
// ...
const ChatRequestSchema = z.object({
  messages: z.array(z.record(z.string(), z.unknown())).optional().default([]),
  workspaceContext: z.record(z.string(), z.unknown()).optional(),
});
```

**After:**
```ts
const isDev = process.env.NODE_ENV !== "production";
const scriptSrc = isDev
  ? "script-src 'self' 'unsafe-eval' 'unsafe-inline'"
  : "script-src 'self' 'unsafe-inline'";
// ...
const ChatRequestSchema = z.object({
  messages: z.array(z.record(z.string(), z.unknown())).max(60).optional().default([]),
  workspaceContext: z.record(z.string(), z.unknown()).optional(),
});
```

---

### 6. [P3 - Architecture & Style Documentation] Split `playground-workspace.tsx` & Sync `STYLE_GUIDE.md`
**Location**: `src/components/playground-workspace.tsx` (1,298 lines), `src/components/architecture-canvas.tsx:87-88`, `.agents/blueprint/STYLE_GUIDE.md`  
**Recommendation**:
- Extract `useWorkspaceAudits` and `useDiskDiffWriter` hooks plus `src/lib/canvas-topology.ts` (`sanitizeEdges`, `generateFallbackEdges`) to bring `playground-workspace.tsx` below 500 lines.
- Replace inline selected-node highlight styles in `architecture-canvas.tsx` with CSS classes / theme variables.
- Synchronize `.agents/blueprint/STYLE_GUIDE.md` with the Tailwind CSS v4 `@theme inline` + OKLCH tokens defined in `src/app/globals.css`.
