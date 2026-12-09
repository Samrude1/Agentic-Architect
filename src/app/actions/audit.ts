"use server";

import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { writeProjectFileToDisk } from "@/app/actions/codegen";
import { validateProjectTargetPath } from "@/lib/path-security";
import {
  evaluateSecurityAudit,
  evaluateOptimizationAudit,
  type AuditFinding,
  type AuditReport,
  type AuditNode,
  type AuditEdge,
} from "@/lib/audit/audit-engines";
import {
  serializeAuditReportMarkdown,
  deserializeAuditReportMarkdown,
} from "@/lib/audit/audit-markdown";

export type { AuditFinding, AuditReport };

function resolveSafeAuditCachePath(projectId: string, type: "security" | "optimization"): string | null {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(projectId)) {
    return null;
  }
  const cacheDir = path.resolve(process.cwd(), ".audit-cache");
  const cacheFile = path.resolve(cacheDir, `${projectId}-${type}.json`);
  const rel = path.relative(cacheDir, cacheFile);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return cacheFile;
}

function parseArchitecturePayload(architectureJson?: string | null): {
  nodes: AuditNode[];
  edges: AuditEdge[];
} {
  if (!architectureJson) return { nodes: [], edges: [] };
  try {
    const parsed = JSON.parse(architectureJson);
    return {
      nodes: parsed.nodes || [],
      edges: parsed.edges || [],
    };
  } catch {
    return { nodes: [], edges: [] };
  }
}

async function saveAuditReportToCache(projectId: string, report: AuditReport) {
  if (!projectId || !report) return;
  const cacheFile = resolveSafeAuditCachePath(projectId, report.type);
  if (!cacheFile) {
    console.warn("Invalid projectId for audit cache:", projectId);
    return;
  }
  try {
    await fs.promises.mkdir(path.dirname(cacheFile), { recursive: true });
    await fs.promises.writeFile(cacheFile, JSON.stringify(report, null, 2), "utf-8");
  } catch (err) {
    console.warn("Could not save audit report to cache:", err);
  }
}

export async function runSecurityAudit(
  projectId?: string,
  architectureJson?: string | null,
  prismaSchema?: string,
  apiCode?: string
): Promise<AuditReport> {
  const { nodes, edges } = parseArchitecturePayload(architectureJson);
  const report = evaluateSecurityAudit(nodes, edges, prismaSchema, apiCode);
  if (projectId) await saveAuditReportToCache(projectId, report);
  return report;
}

export async function runOptimizationAudit(
  projectId?: string,
  architectureJson?: string | null,
  prismaSchema?: string,
  apiCode?: string,
  uiCode?: string
): Promise<AuditReport> {
  const { nodes, edges } = parseArchitecturePayload(architectureJson);
  let targetPath: string | undefined;

  if (projectId) {
    try {
      const project = await prisma.project.findUnique({ where: { id: projectId } });
      if (project) {
        targetPath = project.targetPath || undefined;
        if (!prismaSchema && project.prismaSchema) prismaSchema = project.prismaSchema;
        if (!apiCode && project.apiCode) apiCode = project.apiCode;
        if (!uiCode && project.uiCode) uiCode = project.uiCode;
      }
    } catch {
      // ignore lookup error and proceed with provided inputs
    }
  }

  const report = evaluateOptimizationAudit(nodes, edges, prismaSchema, apiCode, uiCode, targetPath);
  if (projectId) await saveAuditReportToCache(projectId, report);
  return report;
}

export async function formatAuditReportMarkdown(report: AuditReport): Promise<string> {
  return serializeAuditReportMarkdown(report);
}

export async function writeAuditReportToDiskAction(
  projectId: string,
  report: AuditReport
): Promise<{ success: boolean; fullPath?: string; relativePath?: string; error?: string }> {
  if (!projectId) {
    return { success: false, error: "Projektin id puuttuu." };
  }
  if (!report) {
    return { success: false, error: "Audit-raportti puuttuu." };
  }

  const relativePath =
    report.type === "security" ? "docs/SECURITY_AUDIT.md" : "docs/OPTIMIZATION_REPORT.md";
  const markdownContent = serializeAuditReportMarkdown(report);
  const result = await writeProjectFileToDisk(projectId, relativePath, markdownContent);
  if (!result.success) {
    return { success: false, error: result.error };
  }

  await saveAuditReportToCache(projectId, report);
  return { success: true, fullPath: result.fullPath, relativePath };
}

export async function parseAuditReportMarkdown(
  markdown: string,
  type: "security" | "optimization"
): Promise<AuditReport | null> {
  return deserializeAuditReportMarkdown(markdown, type);
}

export async function getLatestAuditReportAction(
  projectId: string,
  type: "security" | "optimization"
): Promise<{ success: boolean; report?: AuditReport; error?: string }> {
  if (!projectId) {
    return { success: false, error: "Projektin id puuttuu." };
  }

  const cacheFile = resolveSafeAuditCachePath(projectId, type);
  if (!cacheFile) {
    return { success: false, error: "Virheellinen projektin tunniste." };
  }

  try {
    if (fs.existsSync(cacheFile)) {
      const data = await fs.promises.readFile(cacheFile, "utf-8");
      return { success: true, report: JSON.parse(data) as AuditReport };
    }
  } catch (err) {
    console.warn("Error reading audit cache file:", err);
  }

  const docFileName =
    type === "security" ? "docs/SECURITY_AUDIT.md" : "docs/OPTIMIZATION_REPORT.md";

  try {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (project?.targetPath) {
      const targetVal = validateProjectTargetPath(project.targetPath);
      if (targetVal.isValid && targetVal.normalizedPath) {
        const docFile = path.resolve(targetVal.normalizedPath, docFileName);
        if (fs.existsSync(docFile)) {
          const parsedReport = deserializeAuditReportMarkdown(
            await fs.promises.readFile(docFile, "utf-8"),
            type
          );
          if (parsedReport) {
            await saveAuditReportToCache(projectId, parsedReport);
            return { success: true, report: parsedReport };
          }
        }
      }
    }
  } catch (err) {
    console.warn("Error checking project targetPath for audit report:", err);
  }

  try {
    const localDocFile = path.resolve(process.cwd(), docFileName);
    if (fs.existsSync(localDocFile)) {
      const parsedReport = deserializeAuditReportMarkdown(
        await fs.promises.readFile(localDocFile, "utf-8"),
        type
      );
      if (parsedReport) {
        await saveAuditReportToCache(projectId, parsedReport);
        return { success: true, report: parsedReport };
      }
    }
  } catch (err) {
    console.warn("Error checking local workspace for audit report:", err);
  }

  return { success: false, error: "Ei aiempaa raporttia tallennettuna." };
}
