import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool, isStepCount } from "ai";
import { z } from "zod";
import { WorkspaceContext } from "@/types/workspace-context";
import { mergeArchitectureNodes, sanitizeEdges, pruneDanglingEdges } from "@/lib/canvas-topology";
import {
  PATCHED_PRISMA_SCHEMA,
  PATCHED_API_CODE,
  OPTIMIZED_PRISMA_SCHEMA,
  OPTIMIZED_API_CODE,
  OPTIMIZED_UI_CODE,
} from "@/lib/codegen/remediation-templates";
import {
  buildSecureArchitecture,
  buildOptimizedArchitecture,
  handleDeterministicSecurityRemediation,
  handleDeterministicCodeOptimization,
  handleOptimizationAnalysis,
  respondWithSmartFallback,
} from "@/lib/chat/fallback-handlers";

export const maxDuration = 30;

const applySecurityRemediationSchema = z
  .object({
    reason: z.string().optional().default("Security remediation according to OWASP Top 10 recommendations"),
    summary: z.string().optional().default("Fixed missing authentication and password protection"),
  })
  .passthrough();

const applyCodeOptimizationSchema = z
  .object({
    reason: z.string().optional().default("Code and architecture performance optimization"),
    summary: z.string().optional().default("Optimized database indexes, caching, and component rendering"),
  })
  .passthrough();

const nodeSchema = z
  .object({
    id: z.string(),
    type: z.string().optional(),
    data: z
      .object({
        label: z.string().optional().default("Component"),
        description: z.string().optional().default(""),
        tech: z.string().optional().default(""),
      })
      .passthrough()
      .optional()
      .default({ label: "Component", description: "", tech: "" }),
    position: z
      .object({
        x: z.number().optional().default(100),
        y: z.number().optional().default(100),
      })
      .optional()
      .default({ x: 100, y: 100 }),
  })
  .passthrough();

const edgeSchema = z
  .object({
    id: z.string().optional(),
    source: z.string(),
    target: z.string(),
    label: z.string().optional().default(""),
    animated: z.boolean().optional().default(true),
  })
  .passthrough();

const architectureSchema = z.object({
  nodes: z.array(nodeSchema),
  edges: z.array(edgeSchema),
  mode: z.enum(["replace", "merge"]).optional().default("replace"),
});

const updateGateCodeSchema = z.object({
  gate: z.enum(["gate1", "gate2", "gate3"]),
  code: z.string().optional(),
  summary: z.string().optional().default("Updated code"),
});

const ChatRequestSchema = z.object({
  messages: z.array(z.record(z.string(), z.unknown())).max(60).optional().default([]),
  workspaceContext: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: Request) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsedBody = ChatRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return Response.json(
      { error: "Invalid request payload", details: parsedBody.error.flatten() },
      { status: 400 }
    );
  }

  const messages = parsedBody.data.messages;
  const workspaceContext = parsedBody.data.workspaceContext as WorkspaceContext | undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const normalizedMessages = (messages || []).map((m: any) => {
    let content = "";
    if (typeof m.content === "string") {
      content = m.content;
    } else if (Array.isArray(m.parts)) {
      content = m.parts
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .filter((p: any) => p.type === "text" && typeof p.text === "string")
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((p: any) => p.text)
        .join("");
    }
    return {
      role: m.role || "user",
      content: content || "Continue analyzing the architecture.",
    };
  });

  const lastUserMessage =
    normalizedMessages.filter((m: { role: string; content: string }) => m.role === "user").pop()?.content || "";

  const p = lastUserMessage.toLowerCase();

  const isSecurityRemediation =
    p.includes("suorita tietoturvakorjaus") ||
    p.includes("tietoturvakorjaus") ||
    p.includes("anna agentille korjattavaksi") ||
    p.includes("korjaa tietoturva") ||
    p.includes("tietoturvakorjaukset") ||
    p.includes("tietoturva-audit") ||
    (p.includes("security") && (p.includes("korja") || p.includes("fix") || p.includes("apply") || p.includes("audit"))) ||
    (p.includes("audit") && p.includes("korja"));

  const isOptimizationApply =
    p.includes("toteuta optimointi") ||
    p.includes("hyväksyn optimoinnin") ||
    p.includes("hyväksy optimointi") ||
    p.includes("optimoi koodi suoraan") ||
    p.includes("suorita optimointi") ||
    p.includes("suorita koodin optimointi") ||
    p.includes("päivitä optimoitu koodi") ||
    p.includes("toteuta parannusehdotukset") ||
    p.includes("apply optimization") ||
    p.includes("approve optimization") ||
    p.includes("run optimization") ||
    p.includes("apply the optimizations") ||
    ((p === "kyllä" || p.includes("kyllä") || p.includes("toteuta") || p.includes("anna mennä") || p.includes("hyväksyn") || p === "yes" || p.includes("yes, apply") || p.includes("go ahead")) &&
      (workspaceContext?.latestAudit?.type === "optimization" || p.includes("optimoi") || p.includes("optimi")));

  const isOptimizationAnalysis =
    p.includes("optimoi") ||
    p.includes("optimointi") ||
    p.includes("optimize") ||
    p.includes("optimization") ||
    p.includes("spagetti") ||
    p.includes("spaghetti") ||
    p.includes("bloated") ||
    p.includes("suorituskyky") ||
    p.includes("performance") ||
    p.includes("pullonkaula") ||
    p.includes("bottleneck") ||
    p.includes("refaktoroi") ||
    p.includes("refactor") ||
    p.includes("siisti koodi") ||
    p.includes("clean code") ||
    p.includes("koodin laatu") ||
    p.includes("code quality") ||
    p.includes("paisuneet tiedostot") ||
    p.includes("analysoi koodipohja");

  // Deterministic studio-grade routines are ALWAYS executed first
  // This guarantees 100% complete, high-quality code and prevents vague LLM placeholders.
  if (isSecurityRemediation) {
    return handleDeterministicSecurityRemediation(workspaceContext);
  }

  if (isOptimizationApply) {
    return handleDeterministicCodeOptimization(workspaceContext);
  }

  if (isOptimizationAnalysis) {
    return handleOptimizationAnalysis(workspaceContext);
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey || apiKey.includes("your-openrouter-key")) {
    return respondWithSmartFallback(lastUserMessage, workspaceContext);
  }

  try {
    const openrouter = createOpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey,
      headers: {
        "HTTP-Referer": "https://github.com/Samrude1/Agentic-Architect",
        "X-Title": "Agentic Architect",
      },
    });

    let contextSection = "";
    if (workspaceContext) {
      const { activeTab, projectName, targetPath, nodes, edges, gateStatus, latestAudit } = workspaceContext;
      const tabNames: Record<string, string> = {
        canvas: "Architecture Diagram (Canvas)",
        schema: "Gate 1 (Prisma Database)",
        api: "Gate 2 (Backend API & Actions)",
        ui: "Gate 3 (React 19 UI Dashboard)",
      };

      const nodesSummary = (nodes || [])
        .map((n) => {
          const label = n.data?.label || "Component";
          const tech = n.data?.tech || "N/A";
          const desc = n.data?.description ? ` | Description: ${n.data.description}` : "";
          return `- Node [id: "${n.id}"] "${label}" (${tech}) @ (${n.position?.x ?? 0}, ${n.position?.y ?? 0})${desc}`;
        })
        .join("\n");

      const nodeMap = new Map((nodes || []).map((n) => [n.id, n.data?.label || n.id]));
      const edgesSummary = (edges || [])
        .map((e) => {
          const src = nodeMap.get(e.source) || e.source;
          const dst = nodeMap.get(e.target) || e.target;
          const label = e.label ? ` --[${e.label}]--> ` : " ---> ";
          return `- [${e.source}] "${src}"${label}[${e.target}] "${dst}"`;
        })
        .join("\n");

      contextSection = `
=== REAL-TIME WORKSPACE STATE AND ARCHITECTURE ===
- Active user view: ${tabNames[activeTab] || activeTab}
- Project: ${projectName || "Untitled Project"}
- Target directory: ${targetPath || "Not set yet"}
- Canvas components (${nodes?.length || 0}):
${nodesSummary || "No components on canvas yet."}
- Canvas connections (${edges?.length || 0}):
${edgesSummary || "No connections on canvas yet."}
- Code drafts in workspace:
  * Gate 1 (Prisma): ${gateStatus?.hasSchema ? "Generated" : "Not generated"}
${gateStatus?.schemaPreview ? `    [Prisma Schema preview]:\n${gateStatus.schemaPreview.slice(0, 1000)}\n` : ""}
  * Gate 2 (API): ${gateStatus?.hasApi ? "Generated" : "Not generated"}
${gateStatus?.apiPreview ? `    [API Code preview]:\n${gateStatus.apiPreview.slice(0, 1000)}\n` : ""}
  * Gate 3 (UI): ${gateStatus?.hasUi ? "Generated" : "Not generated"}
${gateStatus?.uiPreview ? `    [UI Code preview]:\n${gateStatus.uiPreview.slice(0, 1000)}\n` : ""}
${
  latestAudit
    ? `- Latest audit (${latestAudit.type}): Grade ${latestAudit.grade} (${latestAudit.score}/100)
  Key findings: ${(latestAudit.criticalFindings || []).map((f) => f.title).join(", ")}`
    : ""
}
======================================================
`;
    }

    const systemPrompt = `You are an experienced Principal Software Architect and real-time AI Co-Pilot in the development environment.
You act as a proactive and knowledgeable pair programmer for the developer: the developer works in the workspace on the left, and you assist in the chat on the right.

${contextSection}

KEY OPERATING INSTRUCTIONS AND ARCHITECTURE AWARENESS:
1. PROJECT-SPECIFIC PRECISION (NO CROSS-CONTAMINATION):
   - Treat EACH project completely independently based on the context above (\`projectName\`, \`nodes\`, \`edges\`).
   - NEVER refer to other projects (such as PulseDesk) if they are not the active project in the context above!
   - NEVER invent non-existent nodes (e.g., Node 6/7/8, Redis, or Webhooks) if they are not on this project's canvas or requested by the user.
   - When the user asks to modify the architecture — for example switching the database to a local database (SQLite / LocalStorage), removing authentication, or adding/removing components — IMMEDIATELY call the \`update_architecture\` tool (\`mode: "replace"\`) and provide the complete updated \`nodes\` and \`edges\` list (without removed nodes or dangling edges pointing to them).
   - Use \`mode: "merge"\` ONLY when updating an existing single node's description or technology without removing other nodes.

2. CODE OPTIMIZATION, SPAGHETTI CODE, AND BLOATED FILES:
   - When the user asks for code optimization or spaghetti code and bloated files analysis:
     * Phase 1 (Analysis & proposal): Provide a clear visual analysis of the current project's codebase and workspace Gates.
     * Present concrete improvement suggestions and ask the user for confirmation: "Would you like me to apply these optimizations directly to the workspace (Gates 1–3)?"
     * Phase 2 (Execution): When the user approves or asks to apply directly, call the "apply_code_optimization" tool to push the optimized code and diagram to the workspace!

3. TOOL USAGE:
   - "update_architecture": When the architecture needs to be updated, database switched, nodes removed (e.g., authentication), or new components added.
   - "apply_security_remediation": When the user requests security fixes or OWASP recommendation implementation.
   - "apply_code_optimization": When the user requests code and architecture performance optimization.
   - "update_gate_code": When the user wants to edit a specific Gate 1 (Prisma), Gate 2 (API), or Gate 3 (UI) code file.

4. COMMUNICATION STYLE:
   - Respond clearly, concisely, and professionally in English.
   - Use clear headings, lists, and bold text.`;

    // Real AI SDK Tools using standard inputSchema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const applySecurityRemediationTool: any = tool({
      description:
        "Applies security audit recommendations: adds an Auth Service and connects it to PostgreSQL on the canvas, and generates a secured Gate 1 Prisma schema and Gate 2 API code.",
      inputSchema: applySecurityRemediationSchema,
      execute: async () => {
        const secureGraph = buildSecureArchitecture(workspaceContext?.nodes, workspaceContext?.edges);
        return {
          success: true,
          nodes: secureGraph.nodes,
          edges: secureGraph.edges,
          gate1Code: PATCHED_PRISMA_SCHEMA,
          gate2Code: PATCHED_API_CODE,
          summary: "Updated Auth Service, PostgreSQL, NextAuth User/Session models, and protected API routes.",
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const applyCodeOptimizationTool: any = tool({
      description:
        "Applies code and architecture performance optimization: updates Gate 1 Prisma schema composite indexes, Gate 2 API route revalidation and cache control, Gate 3 UI component memoized filtering, and optimizes infrastructure nodes on the canvas.",
      inputSchema: applyCodeOptimizationSchema,
      execute: async () => {
        const optimizedGraph = buildOptimizedArchitecture(workspaceContext?.nodes, workspaceContext?.edges);
        return {
          success: true,
          nodes: optimizedGraph.nodes,
          edges: optimizedGraph.edges,
          gate1Code: OPTIMIZED_PRISMA_SCHEMA,
          gate2Code: OPTIMIZED_API_CODE,
          gate3Code: OPTIMIZED_UI_CODE,
          summary: "Optimized Gate 1 (Prisma composite indexes), Gate 2 (API revalidation & caching), and Gate 3 (UI memoization).",
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateArchitectureTool: any = tool({
      description:
        "Updates the architecture diagram nodes and edges on the canvas. Use mode='replace' (default) when adding, replacing, or removing nodes; use mode='merge' only to enrich a single node.",
      inputSchema: architectureSchema,
      execute: async (args: z.infer<typeof architectureSchema>) => {
        const currentNodes = workspaceContext?.nodes || [];
        const shouldReplace =
          args.mode !== "merge" && !(currentNodes.length > 2 && args.nodes.length === 1);
        const finalNodes = mergeArchitectureNodes(currentNodes, args.nodes as never, {
          replace: shouldReplace,
        });
        const rawEdges = shouldReplace
          ? args.edges || []
          : args.edges && args.edges.length > 0
          ? args.edges
          : workspaceContext?.edges || [];
        const sanitizedEdges = pruneDanglingEdges(sanitizeEdges(rawEdges as never), finalNodes);
        return {
          success: true,
          nodes: finalNodes,
          edges: sanitizedEdges,
          replace: shouldReplace,
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateGateCodeTool: any = tool({
      description: "Updates source code in the workspace Gate tab.",
      inputSchema: updateGateCodeSchema,
      execute: async (args: z.infer<typeof updateGateCodeSchema>) => {
        let code = args.code;
        if (!code) {
          code = args.gate === "gate1" ? PATCHED_PRISMA_SCHEMA : PATCHED_API_CODE;
        }
        return {
          success: true,
          gate: args.gate,
          code,
          summary: args.summary || "Code updated.",
        };
      },
    } as never);

    const result = streamText({
      model: openrouter("openai/gpt-4o-mini"),
      system: systemPrompt,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      messages: normalizedMessages as any,
      tools: {
        apply_security_remediation: applySecurityRemediationTool,
        apply_code_optimization: applyCodeOptimizationTool,
        update_architecture: updateArchitectureTool,
        update_gate_code: updateGateCodeTool,
      },
      toolChoice: isSecurityRemediation
        ? { type: "tool", toolName: "apply_security_remediation" }
        : isOptimizationApply
        ? { type: "tool", toolName: "apply_code_optimization" }
        : "auto",
      stopWhen: isStepCount(3),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.warn("API route error, responding with Smart Fallback:", error);
    return respondWithSmartFallback(lastUserMessage, workspaceContext);
  }
}

