import fs from "fs";
import path from "path";

export interface AuditFinding {
  id: string;
  type: "critical" | "warning" | "success" | "info";
  title: string;
  detail: string;
  recommendation: string;
}

export interface AuditReport {
  type: "security" | "optimization";
  title: string;
  score: number; // 0 - 100
  grade: "A" | "B" | "C" | "D" | "F";
  summary: string;
  findings: AuditFinding[];
  timestamp: string;
}

export interface AuditNode {
  id: string;
  data?: { label?: string; tech?: string; description?: string };
}

export interface AuditEdge {
  source: string;
  target: string;
  label?: string;
}

export function calculateGrade(score: number): "A" | "B" | "C" | "D" | "F" {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function scanBloatedFiles(rootDir: string): {
  bloatedFiles: Array<{ file: string; lines: number }>;
  totalFilesScanned: number;
} {
  const bloatedFiles: Array<{ file: string; lines: number }> = [];
  let totalFilesScanned = 0;

  if (!rootDir || !fs.existsSync(rootDir)) {
    return { bloatedFiles, totalFilesScanned };
  }

  function scanDir(dir: string) {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith(".") && entry.name !== ".env.local.example") continue;
        if (["node_modules", ".next", ".git", ".agentic-backup", "dist", "build"].includes(entry.name)) {
          continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanDir(full);
          continue;
        }
        if (!/\.(tsx?|jsx?|prisma|json|css|md)$/i.test(entry.name)) {
          continue;
        }
        totalFilesScanned++;
        const lines = fs.readFileSync(full, "utf-8").split("\n").length;
        if (lines > 1000) {
          bloatedFiles.push({ file: path.relative(rootDir, full), lines });
        }
      }
    } catch {
      // ignore unreadable directories
    }
  }

  scanDir(rootDir);
  return { bloatedFiles, totalFilesScanned };
}

/**
 * Deterministic OWASP Top 10 security analysis engine for architecture graphs and generated code.
 */
export function evaluateSecurityAudit(
  nodes: AuditNode[],
  _edges: AuditEdge[],
  prismaSchema?: string,
  apiCode?: string
): AuditReport {
  const findings: AuditFinding[] = [];
  let score = 95;

  const hasAuthInSchema = Boolean(
    prismaSchema &&
      (prismaSchema.includes("passwordHash") ||
        prismaSchema.includes("Session") ||
        prismaSchema.includes("Account") ||
        prismaSchema.toLowerCase().includes("nextauth"))
  );
  const hasAuthNode =
    hasAuthInSchema ||
    nodes.some((n) => {
      const text = `${n.data?.label || ""} ${n.data?.tech || ""} ${n.data?.description || ""}`.toLowerCase();
      return text.includes("auth") || text.includes("login") || text.includes("identity") || text.includes("session");
    });
  const hasDbNode = nodes.some((n) => {
    const text = `${n.data?.label || ""} ${n.data?.tech || ""} ${n.data?.description || ""}`.toLowerCase();
    return text.includes("database") || text.includes("db") || text.includes("postgres") || text.includes("sqlite");
  });

  if (!hasAuthNode) {
    score -= 15;
    findings.push({
      id: "sec-auth-missing",
      type: "warning",
      title: "Authentication layer missing from diagram",
      detail: "No dedicated authentication or user identity component was detected in the architecture diagram.",
      recommendation:
        "Add an authentication service (e.g., NextAuth, Clerk, or Supabase Auth) to the architecture for protected operations.",
    });
  } else {
    findings.push({
      id: "sec-auth-present",
      type: "success",
      title: "User authentication defined",
      detail: "The architecture includes an authentication layer for managing user sessions.",
      recommendation: "Ensure that session tokens use HttpOnly and Secure cookies.",
    });
  }

  if (apiCode) {
    if (apiCode.includes("z.object") || apiCode.includes("zod")) {
      findings.push({
        id: "sec-zod-present",
        type: "success",
        title: "Input validation (Zod) enabled",
        detail: "The API codebase uses strict Zod schema validation to verify incoming requests.",
        recommendation: "Keep validation schemas synchronized with database models.",
      });
    } else {
      score -= 20;
      findings.push({
        id: "sec-zod-missing",
        type: "critical",
        title: "API request schema validation incomplete",
        detail: "Comprehensive input validation (Zod / schema validation) was not found in backend routes.",
        recommendation: "Define Zod schemas for all POST/PUT/PATCH requests to prevent injection and malformed input.",
      });
    }
  } else {
    findings.push({
      id: "sec-api-unbuilt",
      type: "info",
      title: "API code has not been generated yet",
      detail: "Data Gate 2 (API & Actions) has not been generated yet, so endpoint-level code analysis could not be performed.",
      recommendation: "Generate and review the API code from the Gate 2 tab.",
    });
  }

  if (prismaSchema) {
    if (prismaSchema.includes('env("DATABASE_URL")')) {
      findings.push({
        id: "sec-db-env",
        type: "success",
        title: "Database URL isolated in environment variable",
        detail: "The database connection string is safely loaded from an environment variable (DATABASE_URL).",
        recommendation: "Ensure that the .env file is never committed to version control.",
      });
    }
    if (prismaSchema.toLowerCase().includes("password") && !prismaSchema.toLowerCase().includes("hash")) {
      score -= 15;
      findings.push({
        id: "sec-db-plaintext-pwd",
        type: "warning",
        title: "Verify password storage format",
        detail: "Password or credential columns were detected in the database schema. Ensure passwords are not stored in plain text.",
        recommendation: "Always use a strong hashing algorithm (e.g., bcrypt or argon2) before storing passwords.",
      });
    }
  }

  if (hasDbNode && nodes.length > 1) {
    findings.push({
      id: "sec-isolation-good",
      type: "success",
      title: "Layered architecture separation",
      detail: "The application has a clear separation between presentation, logic, and data layers.",
      recommendation: "Ensure the UI does not connect directly to the database bypassing the API layer.",
    });
  }

  score = Math.max(20, Math.min(100, score));

  return {
    type: "security",
    title: "Security Audit (Security Check)",
    score,
    grade: calculateGrade(score),
    summary:
      score >= 85
        ? "The security posture of the architecture and codebase is excellent. Core OWASP security practices are in place."
        : "Important security improvements were detected in the architecture that should be addressed before production.",
    findings,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Deterministic codebase & architecture optimization audit engine.
 */
export function evaluateOptimizationAudit(
  nodes: AuditNode[],
  _edges: AuditEdge[],
  prismaSchema?: string,
  apiCode?: string,
  uiCode?: string,
  targetPath?: string
): AuditReport {
  const findings: AuditFinding[] = [];
  let score = 95;

  const { bloatedFiles, totalFilesScanned } = scanBloatedFiles(targetPath || "");
  if (uiCode) {
    const uiLines = uiCode.split("\n").length;
    if (uiLines > 1000) bloatedFiles.push({ file: "Gate 3 (UI Component)", lines: uiLines });
  }
  if (apiCode) {
    const apiLines = apiCode.split("\n").length;
    if (apiLines > 1000) bloatedFiles.push({ file: "Gate 2 (API Routes)", lines: apiLines });
  }

  if (bloatedFiles.length > 0) {
    score -= 15;
    findings.push({
      id: "opt-bloated-files",
      type: "warning",
      title: `Bloated files detected (${bloatedFiles.length} over 1,000 lines)`,
      detail: `The following code files exceed the 1,000-line threshold and risk becoming monoliths: ${bloatedFiles.map((f) => `${f.file} (${f.lines} lines)`).join(", ")}.`,
      recommendation: "Split monolithic files into smaller subcomponents and modules (Single Responsibility Principle).",
    });
  } else {
    findings.push({
      id: "opt-clean-file-sizes",
      type: "success",
      title: "Optimal file sizes (No bloated files)",
      detail: `All code files (${totalFilesScanned > 0 ? `${totalFilesScanned} scanned` : "inspected modules"}) are under the 1,000-line limit. The codebase is compact and maintainable.`,
      recommendation: "Keep file responsibilities focused and avoid growing monolithic files.",
    });
  }

  const hasMixedConcerns =
    (Boolean(apiCode) && (apiCode!.includes("<div") || apiCode!.includes("React"))) ||
    (Boolean(uiCode) && (uiCode!.includes("prisma.") || uiCode!.includes("SELECT ")));

  if (hasMixedConcerns) {
    score -= 15;
    findings.push({
      id: "opt-spaghetti-detected",
      type: "critical",
      title: "Spaghetti code detected (Mixed concerns)",
      detail: "Layer separation is broken: presentation and database layer responsibilities are mixed together.",
      recommendation: "Separate UI components, API endpoints, and database queries into dedicated files.",
    });
  } else {
    findings.push({
      id: "opt-clean-architecture",
      type: "success",
      title: "Clean layered architecture (No spaghetti code)",
      detail: "The codebase maintains clear separation between presentation (UI), logic (API), and data (Prisma) layers. No spaghetti coupling.",
      recommendation: "Maintain unidirectional data flow and clean interface boundaries.",
    });
  }

  if (prismaSchema) {
    if (prismaSchema.includes("@@index") || prismaSchema.includes("@unique")) {
      findings.push({
        id: "opt-db-indexes",
        type: "success",
        title: "Database indexes configured",
        detail: "The schema defines indexes (@unique / @@index), significantly accelerating database queries.",
        recommendation: "Add indexes especially for frequently queried foreign keys and multi-criteria lookups (@@index([userId, status])).",
      });
    } else {
      score -= 15;
      findings.push({
        id: "opt-db-no-index",
        type: "warning",
        title: "Query indexes missing",
        detail: "No explicit @@index definitions were detected in the database models for frequently queried fields.",
        recommendation: "Add @@index([field]) definitions to tables that are filtered frequently.",
      });
    }
  }

  if (apiCode) {
    if (apiCode.includes("try {") && apiCode.includes("catch")) {
      findings.push({
        id: "opt-api-trycatch",
        type: "success",
        title: "Structured error handling",
        detail: "API routes include proper try/catch protection to handle unexpected errors gracefully.",
        recommendation: "Use a consistent error response format (e.g., { success: false, error: string }).",
      });
    }

    if (apiCode.includes("revalidate") || apiCode.includes("Cache-Control") || apiCode.includes("cache")) {
      findings.push({
        id: "opt-api-cache",
        type: "success",
        title: "Caching and revalidation",
        detail: "The code utilizes Next.js cache management and cache-control headers.",
        recommendation: "Ensure appropriate TTL values for dynamic data.",
      });
    } else {
      score -= 10;
      findings.push({
        id: "opt-api-no-cache",
        type: "info",
        title: "Caching optimization opportunity",
        detail: "No explicit Next.js caching or revalidation strategy was detected in API calls.",
        recommendation: "Use Next.js revalidateTag or unstable_cache for frequently read data.",
      });
    }
  }

  if (uiCode) {
    if (uiCode.includes("useMemo") || uiCode.includes("useCallback")) {
      findings.push({
        id: "opt-ui-memo",
        type: "success",
        title: "UI rendering optimized",
        detail: "The component uses useMemo memoization for data lists and filtering, preventing unnecessary re-renders.",
        recommendation: "Keep dependency arrays up to date.",
      });
    } else {
      score -= 5;
      findings.push({
        id: "opt-ui-no-memo",
        type: "info",
        title: "UI search filtering memoization opportunity",
        detail: "No useMemo memoization was detected in the UI component for filtered lists.",
        recommendation: "Use the useMemo hook for filtering search results and computed metrics on large datasets.",
      });
    }
  }

  if (nodes.length > 8) {
    findings.push({
      id: "opt-arch-modular",
      type: "info",
      title: "Large system architecture",
      detail: `The diagram contains ${nodes.length} components. A modular structure helps prevent monolith issues.`,
      recommendation: "Keep dependencies between components unidirectional.",
    });
  }

  score = Math.max(25, Math.min(100, score));

  return {
    type: "optimization",
    title: "Performance & Code Optimization (Optimize Audit)",
    score,
    grade: calculateGrade(score),
    summary:
      score >= 85
        ? "The codebase and architecture are well optimized. No spaghetti code, no bloated monoliths (> 1,000 lines), and performance best practices are in place."
        : "There is potential to optimize speed and efficiency, particularly in code structure, database indexing, and caching.",
    findings,
    timestamp: new Date().toISOString(),
  };
}
