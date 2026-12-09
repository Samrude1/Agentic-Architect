import { describe, it, expect, vi, afterEach } from "vitest";
import type { Edge, Node } from "@xyflow/react";

vi.mock("ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ai")>();
  return {
    ...actual,
    streamText: vi.fn(() => ({
      toUIMessageStreamResponse: () => new Response("live-llm-stream", { status: 200 }),
    })),
  };
});

import { streamText } from "ai";
import { POST } from "@/app/api/chat/route";
import { mergeArchitectureNodes, pruneDanglingEdges } from "@/lib/canvas-topology";
import type { WorkspaceContext } from "@/types/workspace-context";

describe("Chat Co-Pilot Project Isolation & Live Node Edits", () => {
  const originalKey = process.env.OPENROUTER_API_KEY;

  afterEach(() => {
    vi.clearAllMocks();
    if (originalKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalKey;
    }
  });

  it("swaps MongoDB to SQLite Local Database on an unsaved Todo app without PulseDesk leakage", async () => {
    delete process.env.OPENROUTER_API_KEY;

    const unsavedTodoContext: WorkspaceContext = {
      activeTab: "canvas",
      projectName: undefined,
      nodes: [
        { id: "1", type: "input", position: { x: 250, y: 50 }, data: { label: "Next.js Web App", tech: "React/Next.js" } },
        { id: "2", type: "default", position: { x: 250, y: 200 }, data: { label: "REST API", tech: "Next.js API" } },
        { id: "3", type: "default", position: { x: 250, y: 350 }, data: { label: "Task Service", tech: "Node.js" } },
        { id: "4", type: "output", position: { x: 250, y: 500 }, data: { label: "MongoDB", tech: "Database", description: "Tietokanta tehtävien tallentamiseen" } },
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2", label: "HTTPS" },
        { id: "e2-3", source: "2", target: "3", label: "REST" },
        { id: "e3-4", source: "3", target: "4", label: "DB Access" },
      ],
      gateStatus: { hasSchema: false, hasApi: false, hasUi: false },
    };

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "vaihda mongodb lokaaliin tietokantaan" }],
        workspaceContext: unsavedTodoContext,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const streamTextOutput = await res.text();

    expect(streamTextOutput).toContain("update_architecture");
    expect(streamTextOutput).toContain("SQLite Local Database");
    expect(streamTextOutput).toContain("SQLite / Prisma");
    expect(streamTextOutput).not.toContain("PulseDesk");
    expect(streamTextOutput).not.toContain("Solmu 6");
    expect(streamTextOutput).not.toContain("Redis Cache");
  });

  it("removes Auth Service, prunes dangling edges, and swaps database in offline fallback", async () => {
    delete process.env.OPENROUTER_API_KEY;

    const contextWithAuth: WorkspaceContext = {
      activeTab: "canvas",
      projectName: "Todo App",
      nodes: [
        { id: "1", type: "input", position: { x: 250, y: 50 }, data: { label: "Next.js Web App", tech: "React" } },
        { id: "2", type: "default", position: { x: 250, y: 200 }, data: { label: "REST API", tech: "Next.js" } },
        { id: "auth-service", type: "default", position: { x: 500, y: 200 }, data: { label: "Auth Service", tech: "NextAuth" } },
        { id: "3", type: "default", position: { x: 250, y: 350 }, data: { label: "Task Service", tech: "Node.js" } },
        { id: "4", type: "output", position: { x: 250, y: 500 }, data: { label: "MongoDB", tech: "Database" } },
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e2-auth", source: "2", target: "auth-service" },
        { id: "eauth-4", source: "auth-service", target: "4" },
        { id: "e2-3", source: "2", target: "3" },
        { id: "e3-4", source: "3", target: "4" },
      ],
      gateStatus: { hasSchema: false, hasApi: false, hasUi: false },
    };

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "poista autentikointi ja vaihda mongodb lokaaliin tietokantaan" }],
        workspaceContext: contextWithAuth,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const streamTextOutput = await res.text();

    expect(streamTextOutput).toContain('"replace":true');
    expect(streamTextOutput).toContain("SQLite Local Database");
    expect(streamTextOutput).not.toContain('"id":"auth-service"');
    expect(streamTextOutput).not.toContain("e2-auth");
    expect(streamTextOutput).not.toContain("eauth-4");
  });

  it("drops deleted nodes when mergeArchitectureNodes uses replace mode and prunes dangling edges", () => {
    const currentNodes: Node[] = [
      { id: "1", position: { x: 100, y: 50 }, data: { label: "Web" } },
      { id: "auth", position: { x: 300, y: 200 }, data: { label: "Auth Service" } },
      { id: "4", position: { x: 100, y: 500 }, data: { label: "MongoDB" } },
    ];
    const incomingAfterRemoval: Node[] = [
      { id: "1", position: { x: 100, y: 50 }, data: { label: "Web" } },
      { id: "4", position: { x: 100, y: 500 }, data: { label: "SQLite Local Database" } },
    ];
    const edges: Edge[] = [
      { id: "e1-auth", source: "1", target: "auth" },
      { id: "eauth-4", source: "auth", target: "4" },
      { id: "e1-4", source: "1", target: "4" },
    ];

    const replacedNodes = mergeArchitectureNodes(currentNodes, incomingAfterRemoval, { replace: true });
    expect(replacedNodes).toHaveLength(2);
    expect(replacedNodes.some((n) => n.id === "auth")).toBe(false);

    const survivingEdges = pruneDanglingEdges(edges, replacedNodes);
    expect(survivingEdges).toEqual([{ id: "e1-4", source: "1", target: "4" }]);
  });

  it("routes architecture edit prompts to live OpenRouter LLM instead of hardcoded hijack when API key exists", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-live-routing";

    const req = new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "vaihda mongodb lokaaliin tietokantaan" }],
        workspaceContext: {
          activeTab: "canvas",
          nodes: [
            { id: "1", position: { x: 250, y: 50 }, data: { label: "Next.js Web App", tech: "React" } },
            { id: "4", position: { x: 250, y: 500 }, data: { label: "MongoDB", tech: "Database" } },
          ],
          edges: [{ id: "e1-4", source: "1", target: "4" }],
          gateStatus: { hasSchema: false, hasApi: false, hasUi: false },
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(streamText).toHaveBeenCalledTimes(1);
    expect(await res.text()).toBe("live-llm-stream");
  });
});
