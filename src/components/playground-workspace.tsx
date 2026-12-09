"use client";

import { useState, useCallback, useTransition, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Database, LayoutGrid, Server, Zap } from "lucide-react";
import type { Node, Edge } from "@xyflow/react";
import { LazyArchitectureCanvas } from "@/components/lazy-architecture-canvas";
import { ChatSidebar } from "@/components/chat-sidebar";
import { NodeInspector } from "@/components/node-inspector";
import { ConfirmActionDialog } from "@/components/confirm-action-dialog";
import { HomebasePathCard } from "@/components/workspace/homebase-path-card";
import { WorkspaceHeader } from "@/components/workspace/workspace-header";
import { CompletionBanner } from "@/components/workspace/completion-banner";
import { AgentWorkingHud } from "@/components/workspace/agent-working-hud";
import {
  WorkspaceStatusBanners,
  type AgentCodeNotification,
} from "@/components/workspace/workspace-status-banners";
import { useWorkspaceAudits } from "@/hooks/use-workspace-audits";
import { useDiskDiffWriter } from "@/hooks/use-disk-diff-writer";
import { canvasToMermaid } from "@/lib/mermaid-export";
import {
  sanitizeEdges,
  generateFallbackEdges,
  mergeArchitectureNodes,
  pruneDanglingEdges,
} from "@/lib/canvas-topology";
import { inferTechStackAndEnv, type TechStackProfile } from "@/app/actions/tech-stack";
import {
  updateProjectArchitecture,
  generateRealArchitecture,
  createProjectWithArchitecture,
  updateProjectTargetPath,
  updateProjectPrismaSchema,
  updateProjectApiCode,
  updateProjectUiCode,
} from "@/app/actions/project";
import {
  generatePrismaSchemaForProject,
  generateApiRoutesForProject,
  generateUiComponentsForProject,
} from "@/app/actions/codegen";
import type { WorkspaceContext, GateCodeUpdatePayload } from "@/types/workspace-context";

const Gate1SchemaTab = dynamic(() =>
  import("@/components/workspace/gate1-schema-tab").then((m) => m.Gate1SchemaTab)
);
const Gate2ApiTab = dynamic(() =>
  import("@/components/workspace/gate2-api-tab").then((m) => m.Gate2ApiTab)
);
const Gate3UiTab = dynamic(() =>
  import("@/components/workspace/gate3-ui-tab").then((m) => m.Gate3UiTab)
);
const AuditModal = dynamic(() => import("@/components/audit-modal").then((m) => m.AuditModal));
const EnvDialog = dynamic(() => import("@/components/env-dialog").then((m) => m.EnvDialog));
const ExportModal = dynamic(() => import("@/components/export-modal").then((m) => m.ExportModal));
const ProjectHandoverModal = dynamic(() =>
  import("@/components/project-handover-modal").then((m) => m.ProjectHandoverModal)
);
const DiffPreviewDialog = dynamic(() =>
  import("@/components/diff-preview-dialog").then((m) => m.DiffPreviewDialog)
);

interface PlaygroundWorkspaceProps {
  projectId?: string;
  projectName?: string;
  initialPrompt?: string;
  initialNodes?: Node[];
  initialEdges?: Edge[];
  initialTargetPath?: string;
  initialPrismaSchema?: string;
  initialApiCode?: string;
  initialUiCode?: string;
}

const GATE_LABELS: Record<"gate1" | "gate2" | "gate3", string> = {
  gate1: "Gate 1 (Prisma)",
  gate2: "Gate 2 (API)",
  gate3: "Gate 3 (UI)",
};

const GATE_TO_TAB: Record<"gate1" | "gate2" | "gate3", "schema" | "api" | "ui"> = {
  gate1: "schema",
  gate2: "api",
  gate3: "ui",
};

export function PlaygroundWorkspace({
  projectId,
  projectName,
  initialPrompt = "",
  initialNodes = [],
  initialEdges = [],
  initialTargetPath = "",
  initialPrismaSchema = "",
  initialApiCode = "",
  initialUiCode = "",
}: PlaygroundWorkspaceProps) {
  const router = useRouter();
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>(projectId);
  const [currentProjectName, setCurrentProjectName] = useState<string | undefined>(projectName);
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(() => {
    const sanitized = sanitizeEdges(initialEdges);
    if (sanitized.length > 0) return sanitized;
    return initialNodes.length > 0 ? generateFallbackEdges(initialNodes) : [];
  });
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [externalPrompt, setExternalPrompt] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Data Gates & Homebase State
  const [activeTab, setActiveTab] = useState<"canvas" | "schema" | "api" | "ui">("canvas");
  const [targetPath, setTargetPath] = useState<string>(initialTargetPath);
  const [prismaSchema, setPrismaSchema] = useState<string>(initialPrismaSchema);
  const [apiCode, setApiCode] = useState<string>(initialApiCode);
  const [uiCode, setUiCode] = useState<string>(initialUiCode);
  const [isGeneratingSchema, setIsGeneratingSchema] = useState(false);
  const [isGeneratingApi, setIsGeneratingApi] = useState(false);
  const [isGeneratingUi, setIsGeneratingUi] = useState(false);
  const [isGeneratingArch, setIsGeneratingArch] = useState(false);
  const [archGenStep, setArchGenStep] = useState<number>(0);
  const [showArchCompleteBanner, setShowArchCompleteBanner] = useState<boolean>(
    initialNodes.length > 0 && !initialPrismaSchema
  );
  const [savedGates, setSavedGates] = useState<{ gate1?: boolean; gate2?: boolean; gate3?: boolean }>({
    gate1: !!initialPrismaSchema,
    gate2: !!initialApiCode,
    gate3: !!initialUiCode,
  });
  const [agentCodeNotification, setAgentCodeNotification] = useState<AgentCodeNotification | null>(
    null
  );
  const [agentUpdatedGates, setAgentUpdatedGates] = useState<{
    gate1?: { summary: string; timestamp: number };
    gate2?: { summary: string; timestamp: number };
    gate3?: { summary: string; timestamp: number };
  }>({});

  // Modal & Tech Profile States
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState(false);
  const [techProfile, setTechProfile] = useState<TechStackProfile | null>(null);
  const [isEnvDialogOpen, setIsEnvDialogOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "default" | "destructive" | "warning" | "purple";
    icon?: React.ReactNode;
    isLoading?: boolean;
    consequences?: string[];
    onConfirm: () => Promise<void> | void;
  }>({ open: false, title: "", description: "", onConfirm: () => {} });

  const {
    auditReport,
    isAuditModalOpen,
    setIsAuditModalOpen,
    isOptimizing,
    optimizingStatus,
    isAuditingSecurity,
    handleSecurityClick,
    executeOptimizationAudit,
  } = useWorkspaceAudits({
    currentProjectId,
    currentProjectName,
    nodes,
    edges,
    prismaSchema,
    apiCode,
    uiCode,
  });

  const handleGateSaved = useCallback((gate: "gate1" | "gate2" | "gate3") => {
    setSavedGates((prev) => ({ ...prev, [gate]: true }));
    setAgentUpdatedGates((prev) => {
      const next = { ...prev };
      delete next[gate];
      return next;
    });
  }, []);

  const {
    diffDialog,
    setDiffDialog,
    isWritingToDisk,
    diskMessage,
    showDiskMessage,
    handleOpenDiffPreview,
    handleConfirmDiffWrite,
  } = useDiskDiffWriter({
    currentProjectId,
    targetPath,
    onGateSaved: handleGateSaved,
  });

  // Generate initial architecture diagram immediately if canvas is empty and prompt exists
  useEffect(() => {
    let initTimer: NodeJS.Timeout | undefined;
    let t1: NodeJS.Timeout | undefined;
    let t2: NodeJS.Timeout | undefined;

    if (initialPrompt && initialNodes.length === 0) {
      initTimer = setTimeout(() => {
        setIsGeneratingArch(true);
        setArchGenStep(1);
      }, 0);
      t1 = setTimeout(() => setArchGenStep(2), 700);
      t2 = setTimeout(() => setArchGenStep(3), 1400);

      generateRealArchitecture(initialPrompt)
        .then((data) => {
          if (data.nodes && data.nodes.length > 0) {
            setNodes(data.nodes);
            setEdges(data.edges);
            setShowArchCompleteBanner(true);
          }
        })
        .catch((err) => console.error("Failed to generate initial architecture diagram:", err))
        .finally(() => {
          setIsGeneratingArch(false);
          if (initTimer) clearTimeout(initTimer);
          if (t1) clearTimeout(t1);
          if (t2) clearTimeout(t2);
        });
    }

    if (initialPrompt) {
      inferTechStackAndEnv(initialPrompt)
        .then((profile) => setTechProfile(profile))
        .catch((err) => console.error("Failed to infer tech stack profile:", err));
    }

    return () => {
      if (initTimer) clearTimeout(initTimer);
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
    };
  }, [initialPrompt, initialNodes.length]);

  const handleArchitectureUpdate = useCallback(
    (data: { nodes: Node[]; edges: Edge[]; replace?: boolean; mode?: "replace" | "merge" }) => {
      if (!data || !data.nodes || data.nodes.length === 0) return;

      const shouldReplace = data.replace === true || data.mode === "replace";
      const resolvedNodes = mergeArchitectureNodes(nodes, data.nodes, { replace: shouldReplace });
      const rawEdges = shouldReplace
        ? data.edges || []
        : data.edges && data.edges.length > 0
        ? data.edges
        : edges;
      const sanitized = pruneDanglingEdges(sanitizeEdges(rawEdges), resolvedNodes);
      const resolvedEdges =
        sanitized.length > 0
          ? sanitized
          : shouldReplace && data.edges && data.edges.length === 0
          ? []
          : generateFallbackEdges(resolvedNodes);

      setNodes(resolvedNodes);
      setEdges(resolvedEdges);

      if (selectedNode) {
        const found = resolvedNodes.find((n) => n.id === selectedNode.id);
        setSelectedNode(found || null);
      }

      if (currentProjectId && resolvedNodes.length > 0) {
        startTransition(async () => {
          try {
            await updateProjectArchitecture(
              currentProjectId,
              JSON.stringify({ nodes: resolvedNodes, edges: resolvedEdges })
            );
          } catch (err) {
            console.error("Failed to persist updated architecture:", err);
          }
        });
      }
    },
    [currentProjectId, nodes, edges, selectedNode]
  );

  const handleSingleNodeUpdate = (updatedNode: Node) => {
    const updatedNodes = nodes.map((n) => (n.id === updatedNode.id ? updatedNode : n));
    setNodes(updatedNodes);
    setSelectedNode(updatedNode);

    if (currentProjectId) {
      startTransition(async () => {
        await updateProjectArchitecture(currentProjectId, JSON.stringify({ nodes: updatedNodes, edges }));
      });
    }
  };

  const workspaceContext: WorkspaceContext = useMemo(
    () => ({
      activeTab,
      projectId: currentProjectId,
      projectName: currentProjectName,
      targetPath,
      nodes,
      edges,
      gateStatus: {
        hasSchema: !!prismaSchema,
        hasApi: !!apiCode,
        hasUi: !!uiCode,
        schemaPreview: prismaSchema ? prismaSchema.slice(0, 1500) : undefined,
        apiPreview: apiCode ? apiCode.slice(0, 1500) : undefined,
        uiPreview: uiCode ? uiCode.slice(0, 1500) : undefined,
      },
      latestAudit: auditReport
        ? {
            type: auditReport.type,
            grade: auditReport.grade,
            score: auditReport.score,
            title: auditReport.title,
            summary: auditReport.summary,
            criticalFindings: auditReport.findings
              .filter((f) => f.type === "critical" || f.type === "warning")
              .map((f) => ({
                title: f.title,
                detail: f.detail,
                recommendation: f.recommendation,
              })),
          }
        : null,
    }),
    [activeTab, currentProjectId, currentProjectName, targetPath, nodes, edges, prismaSchema, apiCode, uiCode, auditReport]
  );

  const handleAgentCodeUpdate = useCallback(
    (data: GateCodeUpdatePayload) => {
      if (data.gate === "gate1") {
        setPrismaSchema(data.code);
        if (currentProjectId) updateProjectPrismaSchema(currentProjectId, data.code).catch(console.error);
      } else if (data.gate === "gate2") {
        setApiCode(data.code);
        if (currentProjectId) updateProjectApiCode(currentProjectId, data.code).catch(console.error);
      } else if (data.gate === "gate3") {
        setUiCode(data.code);
        if (currentProjectId) updateProjectUiCode(currentProjectId, data.code).catch(console.error);
      }

      setSavedGates((prev) => ({ ...prev, [data.gate]: false }));
      const summary = data.summary || "Agentti päivitti koodin tuotantovalmiiksi.";
      const timestamp = Date.now();
      setAgentCodeNotification({
        gate: data.gate,
        label: GATE_LABELS[data.gate] || data.gate,
        summary,
        timestamp,
      });
      setAgentUpdatedGates((prev) => ({ ...prev, [data.gate]: { summary, timestamp } }));
    },
    [currentProjectId]
  );

  const handleSaveToDb = useCallback(() => {
    if (!currentProjectId) return;
    startTransition(async () => {
      await updateProjectArchitecture(currentProjectId, JSON.stringify({ nodes, edges }));
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    });
  }, [currentProjectId, nodes, edges]);

  const handleCreateAndSaveProject = useCallback(() => {
    startTransition(async () => {
      const generatedName = initialPrompt
        ? initialPrompt.slice(0, 30).trim() + (initialPrompt.length > 30 ? "..." : "")
        : "Uusi Arkkitehtuuriprojekti";
      const newProject = await createProjectWithArchitecture(
        generatedName,
        initialPrompt,
        JSON.stringify({ nodes, edges })
      );
      setCurrentProjectId(newProject.id);
      setCurrentProjectName(newProject.name);
      setSavedSuccess(true);
      router.replace(`/playground?projectId=${newProject.id}`);
      setTimeout(() => setSavedSuccess(false), 2500);
    });
  }, [initialPrompt, nodes, edges, router]);

  const handleSaveTargetPath = async (overridePath?: string) => {
    const pathToSave = typeof overridePath === "string" ? overridePath : targetPath;
    if (!currentProjectId) {
      if (pathToSave.trim()) {
        showDiskMessage("success", `Kotikansio valittu: ${pathToSave}`, 3500);
      }
      return;
    }
    try {
      await updateProjectTargetPath(currentProjectId, pathToSave);
      showDiskMessage("success", "Kotikansio (Target Path) tallennettu.", 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kotikansion tallennus epäonnistui.";
      showDiskMessage("error", msg, 5000);
    }
  };

  const handleGenerateSchema = async () => {
    setIsGeneratingSchema(true);
    try {
      const res = await generatePrismaSchemaForProject(
        currentProjectId || "",
        initialPrompt,
        JSON.stringify({ nodes, edges })
      );
      if (res.schema) setPrismaSchema(res.schema);
    } catch (err) {
      console.error("Failed to generate schema:", err);
    } finally {
      setIsGeneratingSchema(false);
    }
  };

  const handleGenerateApiRoutes = async () => {
    setIsGeneratingApi(true);
    try {
      const res = await generateApiRoutesForProject(
        currentProjectId || "",
        initialPrompt,
        JSON.stringify({ nodes, edges }),
        prismaSchema
      );
      if (res.code) setApiCode(res.code);
    } catch (err) {
      console.error("Failed to generate API routes:", err);
    } finally {
      setIsGeneratingApi(false);
    }
  };

  const handleGenerateUiComponents = async () => {
    setIsGeneratingUi(true);
    try {
      const res = await generateUiComponentsForProject(
        currentProjectId || "",
        initialPrompt,
        JSON.stringify({ nodes, edges }),
        prismaSchema,
        apiCode
      );
      if (res.code) setUiCode(res.code);
    } catch (err) {
      console.error("Failed to generate UI components:", err);
    } finally {
      setIsGeneratingUi(false);
    }
  };

  const handleOptimizationClick = useCallback(() => {
    if (isOptimizing) return;
    const targetLabel = currentProjectName?.trim()
      ? `projektin ${currentProjectName.trim()}`
      : "projektin";

    setConfirmDialog({
      open: true,
      title: "Haluatko ajaa optimoinnin läpi?",
      description: `Tämä toiminto suorittaa ${targetLabel} koodipohjan analyysin: tarkastaa turvonneet tiedostot (> 1 000 riviä), etsii spagettikoodin, sekä tutkii tietokantaindeksit ja välimuististrategiat.`,
      confirmLabel: "Kyllä, aja läpi",
      cancelLabel: "Peruuta",
      variant: "warning",
      icon: <Zap className="h-5 w-5" />,
      consequences: [
        "Skannaa projektin lähdekooditiedostot ja hälyttää yli 1 000 rivin tiedostoista",
        "Tarkastaa arkkitehtuurin ja kerrosjaon spagettikoodin varalta",
        "Analysoi tietokantamallien indeksit ja Next.js-välimuistin",
        "Antaa selkeät parannusehdotukset ilman suoria koodimuutoksia",
      ],
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        await executeOptimizationAudit();
      },
    });
  }, [isOptimizing, currentProjectName, executeOptimizationAudit]);

  const handleExportClick = useCallback(() => setIsExportModalOpen(true), []);
  const handleHandoverClick = useCallback(() => setIsHandoverModalOpen(true), []);
  const handleEnvClick = useCallback(() => setIsEnvDialogOpen(true), []);

  const confirmGateRegeneration = (
    hasDraft: boolean,
    options: { title: string; description: string; draftLabel: string; icon: React.ReactNode },
    onRun: () => Promise<void>
  ) => {
    if (!hasDraft) {
      void onRun();
      return;
    }
    setConfirmDialog({
      open: true,
      title: options.title,
      description: options.description,
      confirmLabel: "Kyllä, generoi uudelleen",
      variant: "warning",
      icon: options.icon,
      consequences: [
        `Nykyinen näytöllä oleva ${options.draftLabel} korvataan uudella`,
        "Levyllä olevat tiedostot eivät muutu ennen kuin painat 'Kirjoita levylle'",
      ],
      onConfirm: async () => {
        setConfirmDialog((prev) => ({ ...prev, open: false }));
        await onRun();
      },
    });
  };

  const triggerWriteGateToDisk = (gate: "gate1" | "gate2" | "gate3") => {
    if (gate === "gate1") {
      void handleOpenDiffPreview("prisma/schema.prisma", prismaSchema, "Data Gate 1: Prisma Database Schema");
    } else if (gate === "gate2") {
      void handleOpenDiffPreview("src/app/api/endpoints/route.ts", apiCode, "Data Gate 2: Next.js API Endpoints");
    } else {
      void handleOpenDiffPreview("src/components/features/dashboard.tsx", uiCode, "Data Gate 3: UI Dashboard Component");
    }
  };

  const dismissGateAgentUpdate = (gate: "gate1" | "gate2" | "gate3") => {
    setAgentUpdatedGates((prev) => {
      const next = { ...prev };
      delete next[gate];
      return next;
    });
  };

  const handoverMermaidDiagram = useMemo(
    () => (isHandoverModalOpen ? canvasToMermaid(nodes, edges, { title: currentProjectName }) : ""),
    [isHandoverModalOpen, nodes, edges, currentProjectName]
  );

  return (
    <div className="h-screen flex flex-col bg-muted/20">
      <WorkspaceHeader
        currentProjectId={currentProjectId}
        currentProjectName={currentProjectName}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedGates={savedGates}
        agentUpdatedGates={agentUpdatedGates}
        techProfile={techProfile}
        isPending={isPending}
        savedSuccess={savedSuccess}
        isOptimizing={isOptimizing}
        isAuditingSecurity={isAuditingSecurity}
        onExportClick={handleExportClick}
        onHandoverClick={handleHandoverClick}
        onSecurityCheck={handleSecurityClick}
        onOptimizationCheck={handleOptimizationClick}
        onEnvClick={handleEnvClick}
        onSave={currentProjectId ? handleSaveToDb : handleCreateAndSaveProject}
      />

      <WorkspaceStatusBanners
        isOptimizing={isOptimizing}
        optimizingStatus={optimizingStatus}
        isAuditingSecurity={isAuditingSecurity}
        agentCodeNotification={agentCodeNotification}
        activeTab={activeTab}
        onWriteGateToDisk={triggerWriteGateToDisk}
        onNavigateToGate={(gate) => setActiveTab(GATE_TO_TAB[gate])}
        onDismissNotification={() => setAgentCodeNotification(null)}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 min-h-0 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {activeTab === "canvas" ? (
          <>
            <div
              className={`h-full flex flex-col transition-all duration-300 relative ${
                selectedNode ? "lg:col-span-6" : "lg:col-span-8"
              }`}
            >
              {showArchCompleteBanner && nodes.length > 0 && (
                <CompletionBanner
                  nodeCount={nodes.length}
                  edgeCount={edges.length}
                  onNextStep={() => {
                    setActiveTab("schema");
                    setShowArchCompleteBanner(false);
                  }}
                  onDismiss={() => setShowArchCompleteBanner(false)}
                />
              )}

              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-semibold text-foreground">Visuaalinen Kaavio</h2>
                <span className="text-sm text-muted-foreground font-medium">
                  {nodes.length} komponenttia kaaviossa{" "}
                  {selectedNode ? "• Valittuna: " + ((selectedNode.data?.label as string) || selectedNode.id) : ""}
                </span>
              </div>
              <div className="flex-1 min-h-0 relative">
                <LazyArchitectureCanvas
                  nodes={nodes}
                  edges={edges}
                  selectedNodeId={selectedNode?.id}
                  onNodesChange={setNodes}
                  onEdgesChange={setEdges}
                  onNodeSelect={setSelectedNode}
                  hideHeader={true}
                />
                {isGeneratingArch && <AgentWorkingHud step={archGenStep} />}
              </div>
            </div>

            {selectedNode && (
              <div className="lg:col-span-3 h-full flex flex-col">
                <NodeInspector
                  selectedNode={selectedNode}
                  onNodeUpdate={handleSingleNodeUpdate}
                  onClose={() => setSelectedNode(null)}
                  onTriggerAICheck={setExternalPrompt}
                />
              </div>
            )}
          </>
        ) : (
          <div className="lg:col-span-8 h-full flex flex-col space-y-4 min-h-0">
            <HomebasePathCard
              targetPath={targetPath}
              setTargetPath={setTargetPath}
              onSaveTargetPath={handleSaveTargetPath}
            />

            {activeTab === "schema" ? (
              <Gate1SchemaTab
                prismaSchema={prismaSchema}
                isGeneratingSchema={isGeneratingSchema}
                isWritingToDisk={isWritingToDisk}
                isSaved={Boolean(savedGates.gate1 && !agentUpdatedGates.gate1)}
                diskMessage={diskMessage}
                techProfile={techProfile}
                agentUpdate={agentUpdatedGates.gate1}
                onGenerateSchema={() =>
                  confirmGateRegeneration(
                    Boolean(prismaSchema.trim()),
                    {
                      title: "Generoidaanko tietokantamalli uudelleen?",
                      description:
                        "Projektilla on jo generoitu Prisma-skeema. Uudelleengenerointi korvaa nykyisen luonnoksen tekoälyn luomalla uudella versiolla.",
                      draftLabel: "Prisma-skeemaluonnos",
                      icon: <Database className="h-5 w-5" />,
                    },
                    handleGenerateSchema
                  )
                }
                onWriteToDisk={() => triggerWriteGateToDisk("gate1")}
                onNavigateNext={() => setActiveTab("api")}
                onDismissAgentUpdate={() => dismissGateAgentUpdate("gate1")}
              />
            ) : activeTab === "api" ? (
              <Gate2ApiTab
                apiCode={apiCode}
                isGeneratingApi={isGeneratingApi}
                isWritingToDisk={isWritingToDisk}
                isSaved={Boolean(savedGates.gate2 && !agentUpdatedGates.gate2)}
                diskMessage={diskMessage}
                agentUpdate={agentUpdatedGates.gate2}
                onGenerateApi={() =>
                  confirmGateRegeneration(
                    Boolean(apiCode.trim()),
                    {
                      title: "Generoidaanko API-koodi uudelleen?",
                      description:
                        "Projektilla on jo generoitu taustajärjestelmän API-koodi. Uudelleengenerointi korvaa nykyisen koodiluonnoksen.",
                      draftLabel: "API-koodiluonnos",
                      icon: <Server className="h-5 w-5" />,
                    },
                    handleGenerateApiRoutes
                  )
                }
                onWriteToDisk={() => triggerWriteGateToDisk("gate2")}
                onNavigateNext={() => setActiveTab("ui")}
                onDismissAgentUpdate={() => dismissGateAgentUpdate("gate2")}
              />
            ) : (
              <Gate3UiTab
                uiCode={uiCode}
                isGeneratingUi={isGeneratingUi}
                isWritingToDisk={isWritingToDisk}
                isSaved={Boolean(savedGates.gate3 && !agentUpdatedGates.gate3)}
                diskMessage={diskMessage}
                agentUpdate={agentUpdatedGates.gate3}
                onGenerateUi={() =>
                  confirmGateRegeneration(
                    Boolean(uiCode.trim()),
                    {
                      title: "Generoidaanko UI-komponentit uudelleen?",
                      description:
                        "Projektilla on jo generoitu käyttöliittymäkomponenttiluonnos. Uudelleengenerointi korvaa nykyisen koodin tekoälyn luomalla uudella versiolla.",
                      draftLabel: "UI-koodiluonnos",
                      icon: <LayoutGrid className="h-5 w-5" />,
                    },
                    handleGenerateUiComponents
                  )
                }
                onWriteToDisk={() => triggerWriteGateToDisk("gate3")}
                onNavigateNext={() => setIsHandoverModalOpen(true)}
                onDismissAgentUpdate={() => dismissGateAgentUpdate("gate3")}
              />
            )}
          </div>
        )}

        <div
          className={`h-full flex flex-col transition-all duration-300 ${
            activeTab === "canvas" ? (selectedNode ? "lg:col-span-3" : "lg:col-span-4") : "lg:col-span-4"
          }`}
        >
          <ChatSidebar
            initialPrompt={initialPrompt}
            hasExistingArchitecture={initialNodes.length > 0}
            externalPrompt={externalPrompt}
            onClearExternalPrompt={() => setExternalPrompt(null)}
            onArchitectureUpdate={handleArchitectureUpdate}
            workspaceContext={workspaceContext}
            onCodeUpdate={handleAgentCodeUpdate}
          />
        </div>
      </div>

      <ConfirmActionDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        confirmLabel={confirmDialog.confirmLabel}
        cancelLabel={confirmDialog.cancelLabel}
        variant={confirmDialog.variant}
        icon={confirmDialog.icon}
        isLoading={confirmDialog.isLoading}
        consequences={confirmDialog.consequences}
        onConfirm={confirmDialog.onConfirm}
      />

      {diffDialog.open && (
        <DiffPreviewDialog
          open={diffDialog.open}
          onOpenChange={(open) => setDiffDialog((prev) => ({ ...prev, open }))}
          title={diffDialog.title}
          relativePath={diffDialog.relativePath}
          fullPath={diffDialog.fullPath}
          diff={diffDialog.diff}
          isLoadingPreview={diffDialog.isLoadingPreview}
          isWriting={diffDialog.isWriting}
          writeResult={diffDialog.writeResult}
          onConfirmWrite={handleConfirmDiffWrite}
          onNextStep={
            diffDialog.relativePath === "prisma/schema.prisma"
              ? () => setActiveTab("api")
              : diffDialog.relativePath === "src/app/api/endpoints/route.ts"
              ? () => setActiveTab("ui")
              : diffDialog.relativePath === "src/components/features/dashboard.tsx"
              ? () => setIsHandoverModalOpen(true)
              : undefined
          }
          nextStepLabel={
            diffDialog.relativePath === "prisma/schema.prisma"
              ? "Siirry Data Gate 2:een (API) →"
              : diffDialog.relativePath === "src/app/api/endpoints/route.ts"
              ? "Siirry Data Gate 3:een (UI) →"
              : diffDialog.relativePath === "src/components/features/dashboard.tsx"
              ? "🎉 Kaikki 3 Gatea valmiina! Paketoi ja luovuta projekti →"
              : "Valmis"
          }
        />
      )}

      {isAuditModalOpen && (
        <AuditModal
          report={auditReport}
          open={isAuditModalOpen}
          onOpenChange={setIsAuditModalOpen}
          projectId={currentProjectId}
          targetPath={targetPath}
          onRerunAudit={() => {
            setIsAuditModalOpen(false);
            if (auditReport?.type === "optimization") {
              handleOptimizationClick();
            } else {
              void handleSecurityClick();
            }
          }}
          isRerunning={isOptimizing || isAuditingSecurity}
          onSendToAgent={(agentPrompt) => {
            setActiveTab("canvas");
            setExternalPrompt(agentPrompt);
            setIsAuditModalOpen(false);
          }}
        />
      )}

      {isEnvDialogOpen && (
        <EnvDialog
          open={isEnvDialogOpen}
          onOpenChange={setIsEnvDialogOpen}
          profile={techProfile}
          projectId={currentProjectId}
          targetPath={targetPath}
        />
      )}

      {isExportModalOpen && (
        <ExportModal
          open={isExportModalOpen}
          onOpenChange={setIsExportModalOpen}
          nodes={nodes}
          edges={edges}
          projectName={currentProjectName}
        />
      )}

      {isHandoverModalOpen && (
        <ProjectHandoverModal
          open={isHandoverModalOpen}
          onOpenChange={setIsHandoverModalOpen}
          projectId={currentProjectId}
          projectName={currentProjectName}
          targetPath={targetPath}
          prismaSchema={prismaSchema}
          apiCode={apiCode}
          uiCode={uiCode}
          techProfile={techProfile}
          mermaidDiagram={handoverMermaidDiagram}
          onTriggerCopilotGuidance={(copilotPrompt) => {
            setActiveTab("canvas");
            setExternalPrompt(copilotPrompt);
          }}
        />
      )}
    </div>
  );
}
