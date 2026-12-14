"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Package,
  Download,
  FolderSync,
  Terminal,
  Bot,
  Check,
  Copy,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Layers,
  Sparkles,
  Database,
  FileCode,
  LayoutGrid,
} from "lucide-react";
import {
  buildProjectZipBase64,
  scaffoldProjectTargetFolder,
  type ProjectScaffoldOptions,
} from "@/app/actions/handover";
import type { TechStackProfile } from "@/app/actions/tech-stack";

interface ProjectHandoverModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
  projectName?: string;
  targetPath?: string;
  prismaSchema?: string;
  apiCode?: string;
  uiCode?: string;
  techProfile?: TechStackProfile | null;
  mermaidDiagram?: string;
  onTriggerCopilotGuidance?: (prompt: string) => void;
}

export function ProjectHandoverModal({
  open,
  onOpenChange,
  projectId = "",
  projectName = "Application",
  targetPath = "",
  prismaSchema = "",
  apiCode = "",
  uiCode = "",
  techProfile,
  mermaidDiagram = "",
  onTriggerCopilotGuidance,
}: ProjectHandoverModalProps) {
  const [activeTab, setActiveTab] = useState<"package" | "instructions" | "copilot">("package");
  const [isZipping, setIsZipping] = useState(false);
  const [isScaffolding, setIsScaffolding] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [scaffoldResult, setScaffoldResult] = useState<{
    success: boolean;
    writtenCount?: number;
    error?: string;
  } | null>(null);

  // Clean slug for display
  const cleanSlug = (projectName || "project")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "project";

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const options: ProjectScaffoldOptions = {
        projectName,
        targetPath,
        prismaSchema,
        apiCode,
        uiCode,
        techProfile,
        mermaidDiagram,
      };

      const res = await buildProjectZipBase64(options);
      if (!res.success || !res.zipBase64) {
        throw new Error(res.error || "Failed to create ZIP package.");
      }

      // Convert base64 to blob and trigger download
      const binaryString = atob(res.zipBase64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = res.filename || `${cleanSlug}-turnkey-package.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading zip:", err);
      alert(err instanceof Error ? err.message : "Failed to download ZIP package.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleScaffoldTargetFolder = async () => {
    setIsScaffolding(true);
    setScaffoldResult(null);
    try {
      const options: ProjectScaffoldOptions = {
        projectName,
        targetPath,
        prismaSchema,
        apiCode,
        uiCode,
        techProfile,
        mermaidDiagram,
      };

      const res = await scaffoldProjectTargetFolder(projectId, options);
      if (!res.success) {
        setScaffoldResult({ success: false, error: res.error });
      } else {
        setScaffoldResult({
          success: true,
          writtenCount: res.writtenFiles?.length || 0,
        });
      }
    } catch (err) {
      setScaffoldResult({
        success: false,
        error: err instanceof Error ? err.message : "Failed to scaffold target folder.",
      });
    } finally {
      setIsScaffolding(false);
    }
  };

  const handleAskCopilot = () => {
    const prompt = `The project "${projectName}" is now ready and packaged for handover!
Give me a clear, step-by-step quickstart guide in English:
1. How to open and set up the extracted code in my IDE (e.g., VS Code / Cursor).
2. Which commands I need to run in order (dependencies, .env, database, and dev server).
3. How to test that the Data Gate 2 API endpoints and Data Gate 3 UI work together.
4. Best practices and next steps for further development.`;

    onTriggerCopilotGuidance?.(prompt);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:max-w-3xl md:max-w-4xl lg:max-w-5xl max-h-[92vh] flex flex-col p-0 overflow-hidden bg-background border-border/80 shadow-2xl">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b bg-gradient-to-r from-purple-500/10 via-indigo-500/5 to-emerald-500/10 flex-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/30 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold shadow-sm flex-none">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-bold flex items-center gap-2">
                  <span>Project Handover & Packaging</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-semibold">
                    Turnkey Ready
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Hand over the entire {projectName} application as a standalone .ZIP archive or scaffold the target folder ready to run.
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-4 pt-2 border-t border-border/50">
            <button
              onClick={() => setActiveTab("package")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "package"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Package & Handover</span>
            </button>

            <button
              onClick={() => setActiveTab("instructions")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "instructions"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Setup & IDE Guide</span>
            </button>

            <button
              onClick={() => setActiveTab("copilot")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === "copilot"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <Bot className="h-3.5 w-3.5 text-purple-400" />
              <span>Co-Pilot Guidance</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: PACKAGING (.ZIP & DISK) */}
          {activeTab === "package" && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              {/* Primary Download Action Card */}
              <div className="p-5 rounded-xl border-2 border-purple-500/40 bg-gradient-to-br from-purple-500/10 via-background to-emerald-500/5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm sm:text-base text-foreground flex items-center gap-2">
                      <span>1. Download standalone .ZIP code package</span>
                      <span className="text-[10px] font-semibold bg-purple-500/20 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                        Recommended
                      </span>
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Packages application code, Next.js 15 configs, package.json dependencies, Prisma schema, and setup guide into a downloadable ZIP.
                    </p>
                  </div>

                  <Button
                    onClick={handleDownloadZip}
                    disabled={isZipping}
                    size="default"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md shrink-0 h-11 px-5 min-w-[200px]"
                  >
                    {isZipping ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin shrink-0" />
                        <span>Packaging .ZIP...</span>
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4 shrink-0" />
                        <div className="flex flex-col items-start leading-tight text-left">
                          <span className="text-sm">Download .ZIP Package</span>
                          <span className="text-[10px] text-purple-200 font-normal">
                            {cleanSlug.length > 22 ? `${cleanSlug.slice(0, 20)}...` : cleanSlug}.zip
                          </span>
                        </div>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Secondary Option: Scaffold to target directory on disk */}
              <div className="p-5 rounded-xl border bg-card shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                      <FolderSync className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>2. Scaffold local target folder ready to run</span>
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Writes missing boilerplate files (<code className="text-xs bg-muted px-1 py-0.5 rounded">package.json</code>, <code className="text-xs bg-muted px-1 py-0.5 rounded">tsconfig.json</code>, <code className="text-xs bg-muted px-1 py-0.5 rounded">src/app/layout.tsx</code>, etc.) directly into the project target folder.
                    </p>
                    {targetPath ? (
                      <p className="text-xs font-mono text-purple-600 dark:text-purple-400 pt-1 truncate max-w-lg">
                        📂 {targetPath}
                      </p>
                    ) : (
                      <p className="text-xs text-amber-500 pt-1">
                        ⚠️ Target path is not set in the workspace.
                      </p>
                    )}
                  </div>

                  <Button
                    onClick={handleScaffoldTargetFolder}
                    disabled={isScaffolding || !targetPath}
                    variant="outline"
                    size="default"
                    className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 font-bold shrink-0 h-10 px-4 whitespace-nowrap min-w-[170px]"
                  >
                    {isScaffolding ? (
                      <>
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin shrink-0" />
                        <span>Writing...</span>
                      </>
                    ) : (
                      <>
                        <FolderSync className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                        <span>Scaffold Folder</span>
                      </>
                    )}
                  </Button>
                </div>

                {scaffoldResult && (
                  <div
                    className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                      scaffoldResult.success
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                        : "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20"
                    }`}
                  >
                    {scaffoldResult.success ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 flex-none text-emerald-500" />
                        <span>
                          Target folder scaffolded successfully! Wrote {scaffoldResult.writtenCount} starter files to disk.
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 flex-none text-red-500" />
                        <span>{scaffoldResult.error || "Error writing to target folder."}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Package Contents Checklist */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  What&apos;s included in the package:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <Database className="h-4 w-4 text-purple-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Data Gate 1: Prisma Schema</div>
                      <div className="text-[10px] text-muted-foreground">prisma/schema.prisma</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <FileCode className="h-4 w-4 text-indigo-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Data Gate 2: REST API & Zod</div>
                      <div className="text-[10px] text-muted-foreground">src/app/api/endpoints/route.ts</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <LayoutGrid className="h-4 w-4 text-emerald-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Data Gate 3: UI Dashboard</div>
                      <div className="text-[10px] text-muted-foreground">src/components/features/dashboard.tsx</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <Layers className="h-4 w-4 text-amber-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Next.js 15 & Tailwind Dependencies</div>
                      <div className="text-[10px] text-muted-foreground">package.json, tsconfig.json, next.config.ts</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-blue-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Starter Page & Prisma Singleton</div>
                      <div className="text-[10px] text-muted-foreground">src/app/page.tsx, layout.tsx, prisma.ts</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 p-2.5 rounded-lg border bg-muted/40 text-xs">
                    <Terminal className="h-4 w-4 text-pink-500 flex-none" />
                    <div>
                      <div className="font-semibold text-foreground">Setup Guide & Architecture</div>
                      <div className="text-[10px] text-muted-foreground">README.md, docs/ARCHITECTURE.md</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SETUP & IDE GUIDE */}
          {activeTab === "instructions" && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <div className="p-4 rounded-xl border bg-muted/30 space-y-2">
                <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-purple-500" />
                  <span>Up and running in 5 minutes in any IDE</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Follow these steps after extracting the .ZIP package or opening the target folder in your editor (VS Code, Cursor, Windsurf, or Antigravity).
                </p>
              </div>

              {/* Quick One-Liner Box */}
              <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">
                    ⚡ Quick Command (All setup steps in one line):
                  </span>
                  <button
                    onClick={() =>
                      copyToClipboard("npm install && npx prisma db push && npm run dev", 999)
                    }
                    className="text-xs flex items-center gap-1 text-purple-600 dark:text-purple-400 font-semibold hover:underline"
                  >
                    {copiedIndex === 999 ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedIndex === 999 ? "Copied!" : "Copy command"}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded-lg bg-black/90 text-emerald-400 font-mono text-xs overflow-x-auto">
                  npm install && npx prisma db push && npm run dev
                </pre>
              </div>

              {/* Step-by-Step Breakdown */}
              <div className="space-y-4">
                {/* Step 1 */}
                <div className="p-3.5 rounded-lg border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      Step 1: Navigate to folder and open IDE
                    </span>
                    <button
                      onClick={() => copyToClipboard(`cd ${cleanSlug}\ncode .`, 1)}
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedIndex === 1 ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedIndex === 1 ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-2 rounded bg-muted font-mono text-xs text-foreground">
                    cd {cleanSlug} && code .
                  </pre>
                </div>

                {/* Step 2 */}
                <div className="p-3.5 rounded-lg border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      Step 2: Install dependencies
                    </span>
                    <button
                      onClick={() => copyToClipboard("npm install", 2)}
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedIndex === 2 ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedIndex === 2 ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-2 rounded bg-muted font-mono text-xs text-foreground">
                    npm install
                  </pre>
                </div>

                {/* Step 3 */}
                <div className="p-3.5 rounded-lg border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      Step 3: Copy environment file (.env)
                    </span>
                    <button
                      onClick={() => copyToClipboard("cp .env.example .env.local", 3)}
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedIndex === 3 ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedIndex === 3 ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-2 rounded bg-muted font-mono text-xs text-foreground">
                    cp .env.example .env.local
                  </pre>
                </div>

                {/* Step 4 */}
                <div className="p-3.5 rounded-lg border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      Step 4: Push database schema (Prisma)
                    </span>
                    <button
                      onClick={() => copyToClipboard("npx prisma db push", 4)}
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedIndex === 4 ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedIndex === 4 ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-2 rounded bg-muted font-mono text-xs text-foreground">
                    npx prisma db push
                  </pre>
                </div>

                {/* Step 5 */}
                <div className="p-3.5 rounded-lg border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      Step 5: Start development server
                    </span>
                    <button
                      onClick={() => copyToClipboard("npm run dev", 5)}
                      className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copiedIndex === 5 ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedIndex === 5 ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                  <pre className="p-2 rounded bg-muted font-mono text-xs text-foreground">
                    npm run dev
                  </pre>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    Open in browser: <strong>http://localhost:3000</strong>
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: COPILOT GUIDANCE */}
          {activeTab === "copilot" && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <div className="p-5 rounded-xl border-2 border-purple-500/40 bg-gradient-to-br from-purple-500/15 via-indigo-500/10 to-background space-y-4">
                <div className="flex items-start space-x-3.5">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold shrink-0 mt-0.5">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-base text-foreground">
                      Want Co-Pilot to guide you through setup step by step?
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      You can hand off the setup walkthrough directly to Co-Pilot chat. Co-Pilot will give you tailored instructions for running {projectName}, avoiding common pitfalls, and configuring environment variables.
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    onClick={handleAskCopilot}
                    className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md"
                  >
                    <Bot className="mr-2 h-4 w-4" />
                    <span>Ask Co-Pilot to guide in chat ➔</span>
                  </Button>
                </div>
              </div>

              <div className="p-4 rounded-xl border bg-muted/20 space-y-2 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                  <span>What can Co-Pilot help with?</span>
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>How to test Route Handler API endpoints using curl or Postman.</li>
                  <li>How to use Prisma Studio (<code className="text-[11px] bg-muted px-1">npx prisma studio</code>) to browse the database.</li>
                  <li>How to deploy the project to production (Vercel, Docker, or Netlify).</li>
                  <li>How to add new models to the schema and update UI views.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-muted/20 flex flex-wrap items-center justify-between gap-3 flex-none">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>All files follow Next.js 15 App Router standards.</span>
          </div>

          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
