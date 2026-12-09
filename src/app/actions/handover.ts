"use server";

import fs from "fs";
import path from "path";
import JSZip from "jszip";
import { prisma } from "@/lib/prisma";
import {
  validateProjectTargetPath,
  validateProjectScaffoldWritePath,
} from "@/lib/path-security";
import {
  cleanSlug,
  buildTypeScriptContracts,
  buildProjectScaffoldFiles,
  type ProjectScaffoldOptions,
} from "@/lib/codegen/scaffold-templates";

export type { ProjectScaffoldOptions };

export interface TargetProjectInspection {
  isValidTarget: boolean;
  targetPath: string;
  error?: string;
  exists: boolean;
  files: {
    hasPackageJson: boolean;
    hasTsConfig: boolean;
    hasPrisma: boolean;
    hasApiRoutes: boolean;
    hasUiComponents: boolean;
    hasLayout: boolean;
    hasPage: boolean;
    hasEnvExample: boolean;
    hasSecurityAudit: boolean;
    hasOptimizationReport: boolean;
  };
  totalFilesCount: number;
}

export async function generateTypeScriptContracts(options: ProjectScaffoldOptions): Promise<string> {
  return buildTypeScriptContracts(options);
}

export async function generateProjectScaffoldFiles(
  options: ProjectScaffoldOptions
): Promise<Record<string, string>> {
  return buildProjectScaffoldFiles(options);
}

/**
 * Inspects a target directory on disk to see what parts already exist.
 */
export async function inspectTargetProject(
  targetPath: string
): Promise<TargetProjectInspection> {
  const emptyFiles = {
    hasPackageJson: false,
    hasTsConfig: false,
    hasPrisma: false,
    hasApiRoutes: false,
    hasUiComponents: false,
    hasLayout: false,
    hasPage: false,
    hasEnvExample: false,
    hasSecurityAudit: false,
    hasOptimizationReport: false,
  };

  const val = validateProjectTargetPath(targetPath);
  if (!val.isValid || !val.normalizedPath) {
    return {
      isValidTarget: false,
      targetPath,
      error: val.error || "Virheellinen kotikansio.",
      exists: false,
      files: emptyFiles,
      totalFilesCount: 0,
    };
  }

  const normalized = val.normalizedPath;
  if (!fs.existsSync(normalized)) {
    return {
      isValidTarget: true,
      targetPath: normalized,
      exists: false,
      files: emptyFiles,
      totalFilesCount: 0,
    };
  }

  const check = (rel: string) => fs.existsSync(path.resolve(normalized, rel));
  let totalFilesCount = 0;

  function countFilesRecursively(dir: string, depth = 0): void {
    if (depth > 6) return;
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (["node_modules", ".git", ".next", ".agentic-backup"].includes(entry.name)) continue;
        if (entry.isDirectory()) {
          countFilesRecursively(path.resolve(dir, entry.name), depth + 1);
        } else if (entry.isFile()) {
          totalFilesCount++;
        }
      }
    } catch {
      // ignore read permission errors
    }
  }
  countFilesRecursively(normalized);

  return {
    isValidTarget: true,
    targetPath: normalized,
    exists: true,
    files: {
      hasPackageJson: check("package.json"),
      hasTsConfig: check("tsconfig.json"),
      hasPrisma: check("prisma/schema.prisma"),
      hasApiRoutes: check("src/app/api/endpoints/route.ts") || check("src/app/api"),
      hasUiComponents: check("src/components/features/dashboard.tsx") || check("src/components/features"),
      hasLayout: check("src/app/layout.tsx"),
      hasPage: check("src/app/page.tsx"),
      hasEnvExample: check(".env.example") || check(".env.local.example"),
      hasSecurityAudit: check("docs/SECURITY_AUDIT.md"),
      hasOptimizationReport: check("docs/OPTIMIZATION_REPORT.md"),
    },
    totalFilesCount,
  };
}

/**
 * Scaffolds the missing project files directly to the target directory on disk.
 */
export async function scaffoldProjectTargetFolder(
  projectId: string,
  options: ProjectScaffoldOptions
): Promise<{
  success: boolean;
  error?: string;
  writtenFiles?: string[];
  skippedFiles?: string[];
  targetPath?: string;
}> {
  let targetPath = options.targetPath;

  if (projectId) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (project?.targetPath) {
      targetPath = project.targetPath;
    }
  }

  if (!targetPath) {
    return {
      success: false,
      error: "Kotikansiota (Project Homebase Directory) ei ole asetettu.",
    };
  }

  const targetDirVal = validateProjectTargetPath(targetPath);
  if (!targetDirVal.isValid || !targetDirVal.normalizedPath) {
    return { success: false, error: targetDirVal.error };
  }
  const targetDir = targetDirVal.normalizedPath;

  const scaffoldFiles = buildProjectScaffoldFiles(options);
  const writtenFiles: string[] = [];
  const skippedFiles: string[] = [];

  for (const [relPath, content] of Object.entries(scaffoldFiles)) {
    const pathVal = validateProjectScaffoldWritePath(targetDir, relPath);
    if (!pathVal.isValid || !pathVal.fullPath) {
      skippedFiles.push(relPath);
      continue;
    }

    const fullPath = pathVal.fullPath;
    try {
      if (fs.existsSync(fullPath)) {
        const existing = await fs.promises.readFile(fullPath, "utf-8");
        if (existing !== content) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
          const backupPath = path.resolve(targetDir, ".agentic-backup", timestamp, relPath);
          await fs.promises.mkdir(path.dirname(backupPath), { recursive: true });
          await fs.promises.writeFile(backupPath, existing, "utf-8");
        }
      }

      await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.promises.writeFile(fullPath, content, "utf-8");
      writtenFiles.push(relPath);
    } catch (err) {
      console.error(`Failed to write scaffold file ${relPath}:`, err);
      skippedFiles.push(relPath);
    }
  }

  return {
    success: true,
    writtenFiles,
    skippedFiles,
    targetPath: targetDir,
  };
}

/**
 * Builds a complete standalone .ZIP package of the project.
 */
export async function buildProjectZipBase64(
  options: ProjectScaffoldOptions
): Promise<{
  success: boolean;
  error?: string;
  zipBase64?: string;
  filename?: string;
  fileCount?: number;
}> {
  try {
    const zip = new JSZip();
    const slug = cleanSlug(options.projectName);
    const scaffoldFiles = buildProjectScaffoldFiles(options);
    const addedFiles = new Set<string>();

    if (options.targetPath) {
      const targetDirVal = validateProjectTargetPath(options.targetPath);
      if (targetDirVal.isValid && targetDirVal.normalizedPath && fs.existsSync(targetDirVal.normalizedPath)) {
        const targetDir = targetDirVal.normalizedPath;
        function addDirectoryToZip(currentDir: string, relativePrefix = ""): void {
          const entries = fs.readdirSync(currentDir, { withFileTypes: true });
          for (const entry of entries) {
            if (["node_modules", ".git", ".next", ".agentic-backup", ".DS_Store"].includes(entry.name)) {
              continue;
            }
            const fullEntryPath = path.resolve(currentDir, entry.name);
            const zipRelativePath = relativePrefix ? `${relativePrefix}/${entry.name}` : entry.name;

            if (entry.isDirectory()) {
              addDirectoryToZip(fullEntryPath, zipRelativePath);
            } else if (entry.isFile()) {
              try {
                zip.file(zipRelativePath, fs.readFileSync(fullEntryPath));
                addedFiles.add(zipRelativePath.replace(/\\/g, "/"));
              } catch {
                // Ignore read errors
              }
            }
          }
        }
        addDirectoryToZip(targetDir);
      }
    }

    if (options.prismaSchema && !addedFiles.has("prisma/schema.prisma")) {
      zip.file("prisma/schema.prisma", options.prismaSchema);
      addedFiles.add("prisma/schema.prisma");
    }
    if (options.apiCode && !addedFiles.has("src/app/api/endpoints/route.ts")) {
      zip.file("src/app/api/endpoints/route.ts", options.apiCode);
      addedFiles.add("src/app/api/endpoints/route.ts");
    }
    if (options.uiCode && !addedFiles.has("src/components/features/dashboard.tsx")) {
      zip.file("src/components/features/dashboard.tsx", options.uiCode);
      addedFiles.add("src/components/features/dashboard.tsx");
    }

    for (const [relPath, content] of Object.entries(scaffoldFiles)) {
      const normalizedRel = relPath.replace(/\\/g, "/");
      if (!addedFiles.has(normalizedRel)) {
        zip.file(normalizedRel, content);
        addedFiles.add(normalizedRel);
      }
    }

    const zipBase64 = await zip.generateAsync({
      type: "base64",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    return {
      success: true,
      zipBase64,
      filename: `${slug}-valmis-paketti.zip`,
      fileCount: addedFiles.size,
    };
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Zip-paketin luonti epäonnistui.";
    console.error("Failed to build project zip:", error);
    return { success: false, error: errorMsg };
  }
}
