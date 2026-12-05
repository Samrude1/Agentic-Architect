import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool, isStepCount } from "ai";
import { z } from "zod";
import { WorkspaceContext } from "@/types/workspace-context";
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
  handleArchitectureTopologyDebrief,
  handleDeterministicCodeOptimization,
  handleOptimizationAnalysis,
  respondWithSmartFallback,
} from "@/lib/chat/fallback-handlers";

export const maxDuration = 30;

const applySecurityRemediationSchema = z
  .object({
    reason: z.string().optional().default("Tietoturvakorjaus OWASP Top 10 suositusten mukaisesti"),
    summary: z.string().optional().default("Korjattu puuttuvat todennukset ja salasanasuojaukset"),
  })
  .passthrough();

const applyCodeOptimizationSchema = z
  .object({
    reason: z.string().optional().default("Koodin ja arkkitehtuurin suorituskykyoptimointi"),
    summary: z.string().optional().default("Optimoitu tietokantaindeksit, välimuistitus ja komponenttien renderöinti"),
  })
  .passthrough();

const nodeSchema = z
  .object({
    id: z.string(),
    type: z.string().optional(),
    data: z
      .object({
        label: z.string().optional().default("Komponentti"),
        description: z.string().optional().default(""),
        tech: z.string().optional().default(""),
      })
      .passthrough()
      .optional()
      .default({ label: "Komponentti", description: "", tech: "" }),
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
});

const updateGateCodeSchema = z.object({
  gate: z.enum(["gate1", "gate2", "gate3"]),
  code: z.string().optional(),
  summary: z.string().optional().default("Päivitetty koodi"),
});

const ChatRequestSchema = z.object({
  messages: z.array(z.record(z.string(), z.unknown())).optional().default([]),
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
      content: content || "Jatka arkkitehtuurin analysointia.",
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
    ((p === "kyllä" || p.includes("kyllä") || p.includes("toteuta") || p.includes("anna mennä") || p.includes("hyväksyn")) &&
      (workspaceContext?.latestAudit?.type === "optimization" || p.includes("optimoi")));

  const isOptimizationAnalysis =
    p.includes("optimoi") ||
    p.includes("optimointi") ||
    p.includes("spagetti") ||
    p.includes("bloated") ||
    p.includes("suorituskyky") ||
    p.includes("pullonkaula") ||
    p.includes("refaktoroi") ||
    p.includes("siisti koodi") ||
    p.includes("koodin laatu") ||
    p.includes("paisuneet tiedostot") ||
    p.includes("analysoi koodipohja");

  const isArchitectureQuery =
    p.includes("database") ||
    p.includes("tietokanta") ||
    p.includes("postgres") ||
    p.includes("node") ||
    p.includes("solmu") ||
    p.includes("kaavio") ||
    p.includes("arkkitehtuuri") ||
    p.includes("oikein") ||
    p.includes("onko");

  // Deterministiset studiotason rutiinit suoritetaan AINA ensisijaisesti
  // Tämä takaa 100% täydellisen ja laadukkaan koodin sekä estää LLM:n epämääräiset "/* lähtötilanne */" -placeholderit.
  if (isSecurityRemediation) {
    return handleDeterministicSecurityRemediation(workspaceContext);
  }

  if (isOptimizationApply) {
    return handleDeterministicCodeOptimization(workspaceContext);
  }

  if (isOptimizationAnalysis) {
    return handleOptimizationAnalysis(workspaceContext);
  }

  if (isArchitectureQuery && workspaceContext?.nodes && workspaceContext.nodes.length > 0) {
    return handleArchitectureTopologyDebrief(lastUserMessage, workspaceContext);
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
        canvas: "Arkkitehtuurikaavio (Canvas)",
        schema: "Gate 1 (Prisma Database)",
        api: "Gate 2 (Backend API & Actions)",
        ui: "Gate 3 (React 19 UI Dashboard)",
      };

      const nodesSummary = (nodes || [])
        .map((n) => {
          const label = n.data?.label || "Komponentti";
          const tech = n.data?.tech || "N/A";
          const desc = n.data?.description ? ` | Kuvaus: ${n.data.description}` : "";
          return `- Solmu [id: "${n.id}"] "${label}" (${tech}) @ (${n.position?.x ?? 0}, ${n.position?.y ?? 0})${desc}`;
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
=== TYÖTILAN REAALIAIKAINEN TILANNE JA ARKKITEHTUURI ===
- Käyttäjän aktiivinen näkymä: ${tabNames[activeTab] || activeTab}
- Projekti: ${projectName || "Nimetön projekti"}
- Kohdekansio: ${targetPath || "Ei vielä asetettu"}
- Kankaan komponentit (${nodes?.length || 0} kpl):
${nodesSummary || "Ei komponentteja vielä kankaalla."}
- Kankaan yhteydet (${edges?.length || 0} kpl):
${edgesSummary || "Ei yhteyksiä vielä kankaalla."}
- Koodiluonnokset työtilassa:
  * Gate 1 (Prisma): ${gateStatus?.hasSchema ? "Generoitu" : "Ei generoitu"}
${gateStatus?.schemaPreview ? `    [Prisma Schema esikatselu]:\n${gateStatus.schemaPreview.slice(0, 1000)}\n` : ""}
  * Gate 2 (API): ${gateStatus?.hasApi ? "Generoitu" : "Ei generoitu"}
${gateStatus?.apiPreview ? `    [API Code esikatselu]:\n${gateStatus.apiPreview.slice(0, 1000)}\n` : ""}
  * Gate 3 (UI): ${gateStatus?.hasUi ? "Generoitu" : "Ei generoitu"}
${gateStatus?.uiPreview ? `    [UI Code esikatselu]:\n${gateStatus.uiPreview.slice(0, 1000)}\n` : ""}
${
  latestAudit
    ? `- Viimeisin auditointi (${latestAudit.type}): Arvosana ${latestAudit.grade} (${latestAudit.score}/100)
  Päähavainnot: ${(latestAudit.criticalFindings || []).map((f) => f.title).join(", ")}`
    : ""
}
======================================================
`;
    }

    const systemPrompt = `Olet kokenut Principal Software Architect ja reaaliaikainen Co-Pilot -tekoäly kehitysympäristössä.
Toimit kehittäjän proaktiivisena ja asiantuntevana työparina: kehittäjä tekee työtä vasemmalla työtilassa, ja sinä avustat oikealla chatissa.

${contextSection}

TÄRKEIMMÄT TOIMINTAOHJEET JA TIETOISUUS ARKKITEHTUURISTA:
1. OLE AINA TILANTEEN TASALLA:
   - Tunnet työtilan kankaan ja arkkitehtuurin reaaliaikaisesti yllä olevasta kontekstista. Tiedät tarkalleen kankaan solmut, niiden teknologiat ja yhteydet toisiinsa.
   - ÄLÄ KOSKAAN vastaa passiivisesti tai kysele geneerisesti "Voitko tarkentaa mitä tietokantoja tarvitset ja mihin tarkoitukseen?".
   - Kun käyttäjä kysyy arkkitehtuurista (esim. "onko 2 tai 3 tietokantaa oikein?", "onko tämä oikein?"):
     * Analysoi suoraan nykyinen kankaan rakenne ja yhteydet.
     * Tyypillisessä modernissa fullstack-sovelluksessa (kuten PulseDesk) tarvitaan vain YKSI pääasiallinen relaatiotietokanta (PostgreSQL) sovellusdatalle ja käyttäjätiedoille.
     * Muut alakerroksen solmut ovat tyypillisesti välimuisti/jono (Redis Cache & Queue) nopeille hauille ja tausta-ajoille, sekä ulkoiset rajapinnat/webhookit (External Webhooks & APIs).
     * Jos kankaalla on useampi solmu samalla nimellä (kuten useampi PostgreSQL-solmu), selitä suoraan mistä se johtui ja mikä niiden todellinen rooli kuuluu olla kytkentöjensä perusteella.
     * Tarjoa konkreettinen ratkaisu tai kutsu heti työkalua "update_architecture" korjaamaan ja siistimään solmujen nimet ja roolit kankaalle.

2. KOODIN OPTIMOINTI, SPAGETTIKOODI JA PAISUNEET TIEDOSTOT (BLOATED FILES):
   - Kun käyttäjä pyytää koodin optimointia tai spagettikoodin ja bloated files -analyysiä:
     * Vaihe 1 (Analyysi & ehdotus): Tee selkeä visuaalinen analyysi koodipohjasta ja työtilan Gateista. Tuo esiin:
       1) Terveysindeksi ja arvosana (nykyinen 80/B -> tavoite 95/A).
       2) Paisuneet tiedostot (Bloated files): esim. Gate 3 dashboard.tsx yhdistää suodatuksen, tilat ja modaalit ilman renderöintisuojaa.
       3) Spagettikoodi: tilasiirtymät ja logiikka hajallaan, välimuisti (Redis Cache & Queue) hyödyntämättä API-reiteissä.
       4) Tietokannan ja välimuistin pullonkaulat: puuttuvat yhdistelmäindeksit (@@index([userId, status])), puuttuva revalidatePath / Cache-Control API:ssa.
     * Esitä konkreettiset parannusehdotukset ja kysy vahvistus käyttäjältä: "Haluatko että toteutan nämä optimoinnit suoraan työtilaan (Gatet 1–3)?"
     * Vaihe 2 (Toteutus): Kun käyttäjä hyväksyy tai pyytää suoraan toteuttamaan, kutsu työkalua "apply_code_optimization" viedäksesi optimoidut koodit ja kaavion työtilaan!

3. TYÖKALUJEN KÄYTTÖ:
   - "apply_security_remediation": Kun käyttäjä pyytää tietoturvakorjausta tai OWASP-suositusten toteutusta.
   - "apply_code_optimization": Kun käyttäjä pyytää koodin ja arkkitehtuurin suorituskykyoptimointia.
   - "update_architecture": Kun arkkitehtuuria tulee päivittää, korjata duplikaatteja tai lisätä uusia solmuja.
   - "update_gate_code": Kun käyttäjä haluaa muokata yksittäistä Gate 1 (Prisma), Gate 2 (API) tai Gate 3 (UI) koodia.

4. VIESTINTÄTYYLI:
   - Vastaa selkeästi, tyylikkäästi, itsevarmasti ja ammattimaisesti suomeksi.
   - Käytä selkeitä otsikoita, taulukoita, listoja ja lihavointeja.`;

    // Real AI SDK Tools using standard inputSchema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const applySecurityRemediationTool: any = tool({
      description:
        "Suorittaa tietoturva-auditoinnin suosittelemat korjaukset: lisää Auth Servicen ja kytkee PostgreSQL:ään kankaalla, sekä luo suojatun Gate 1 Prisma -skeeman ja Gate 2 API -koodin.",
      inputSchema: applySecurityRemediationSchema,
      execute: async () => {
        const secureGraph = buildSecureArchitecture(workspaceContext?.nodes, workspaceContext?.edges);
        return {
          success: true,
          nodes: secureGraph.nodes,
          edges: secureGraph.edges,
          gate1Code: PATCHED_PRISMA_SCHEMA,
          gate2Code: PATCHED_API_CODE,
          summary: "Päivitetty Auth Service, PostgreSQL, NextAuth User/Session -mallit ja suojatut API-reitit.",
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const applyCodeOptimizationTool: any = tool({
      description:
        "Toteuttaa koodin ja arkkitehtuurin suorituskykyoptimoinnin: päivittää Gate 1 Prisma -skeeman yhdistelmäindeksit, Gate 2 API -reittien revalidoinnin ja välimuistiohjauksen, Gate 3 UI -komponentin memooidun suodatuksen sekä optimoi infrastruktuurisolmut kankaalla.",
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
          summary: "Optimoitu Gate 1 (Prisma yhdistelmäindeksit), Gate 2 (API revalidointi & välimuisti) ja Gate 3 (UI memoointi).",
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateArchitectureTool: any = tool({
      description: "Päivittää arkkitehtuurikaavion solmut ja yhteydet kankaalle. HUOM: Sisällytä aina koko kaavio tai vähintään säilytä nykyiset solmut, älä koskaan poista muita solmuja vahingossa.",
      inputSchema: architectureSchema,
      execute: async (args: z.infer<typeof architectureSchema>) => {
        const currentNodes = workspaceContext?.nodes || [];
        const isPartial = currentNodes.length > 0 && args.nodes.length < currentNodes.length;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let finalNodes: any[] = args.nodes;
        if (isPartial) {
          const incomingMap = new Map(args.nodes.map((n) => [n.id, n]));
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          finalNodes = currentNodes.map((existing: any) => {
            const incoming = incomingMap.get(existing.id);
            if (!incoming) return existing;
            return {
              ...existing,
              ...incoming,
              data: { ...existing.data, ...incoming.data },
              position: incoming.position || existing.position,
            };
          });
        }

        const sanitizedEdges = (args.edges && args.edges.length > 0 ? args.edges : workspaceContext?.edges || []).map((e, idx) => ({
          ...e,
          id: e.id || `edge-${e.source}-${e.target}-${idx}`,
          animated: e.animated ?? true,
        }));
        return {
          success: true,
          nodes: finalNodes,
          edges: sanitizedEdges,
        };
      },
    } as never);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateGateCodeTool: any = tool({
      description: "Päivittää lähdekoodin työtilan Gate-välilehdelle.",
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
          summary: args.summary || "Koodi päivitetty.",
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

