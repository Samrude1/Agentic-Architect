import { describe, it, expect } from "vitest";
import type { Edge, Node } from "@xyflow/react";
import {
  sanitizeEdges,
  generateFallbackEdges,
  mergeArchitectureNodes,
} from "@/lib/canvas-topology";

describe("Canvas Topology Utilities", () => {
  it("filters malformed edges and assigns deterministic IDs with animated defaults", () => {
    const raw = [
      { id: "", source: "1", target: "2" },
      { id: "bad-1", source: "", target: "2" },
      { id: "bad-2", source: "1", target: "   " },
      { id: "custom-e", source: "2", target: "3", animated: false },
    ] as unknown as Edge[];

    const result = sanitizeEdges(raw);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: "edge-1-2-0", source: "1", target: "2", animated: true });
    expect(result[1]).toMatchObject({ id: "custom-e", source: "2", target: "3", animated: false });
  });

  it("reconstructs standard 4-tier architecture edges from matching nodes", () => {
    const nodes: Node[] = [
      { id: "1", position: { x: 100, y: 50 }, data: { label: "Next.js Web App" } },
      { id: "2", position: { x: 100, y: 200 }, data: { label: "API Gateway" } },
      { id: "auth-service", position: { x: 350, y: 200 }, data: { label: "Auth Service" } },
      { id: "3", position: { x: 100, y: 350 }, data: { label: "Feedback Service" } },
      { id: "4", position: { x: 350, y: 350 }, data: { label: "AI Analysis" } },
      { id: "5", position: { x: 600, y: 350 }, data: { label: "Notification Service" } },
      { id: "6", position: { x: 100, y: 500 }, data: { label: "PostgreSQL Database" } },
      { id: "7", position: { x: 350, y: 500 }, data: { label: "Redis Cache" } },
      { id: "8", position: { x: 600, y: 500 }, data: { label: "External Webhooks" } },
    ];

    const edges = generateFallbackEdges(nodes);
    expect(edges.length).toBe(9);
    expect(edges.some((e) => e.source === "1" && e.target === "2")).toBe(true);
    expect(edges.some((e) => e.source === "2" && e.target === "auth-service")).toBe(true);
    expect(edges.some((e) => e.source === "auth-service" && e.target === "6")).toBe(true);
    expect(edges.some((e) => e.source === "4" && e.target === "7")).toBe(true);
    expect(edges.some((e) => e.source === "5" && e.target === "8")).toBe(true);
  });

  it("merges partial node updates without dropping sibling nodes or valid coordinates", () => {
    const currentNodes: Node[] = [
      { id: "1", position: { x: 100, y: 50 }, data: { label: "Web UI", tech: "React" } },
      { id: "2", position: { x: 100, y: 200 }, data: { label: "API", tech: "Next.js" } },
    ];
    const incomingPartial = [
      { id: "2", data: { description: "Secured with Zod" } },
    ] as unknown as Node[];

    const merged = mergeArchitectureNodes(currentNodes, incomingPartial);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toEqual(currentNodes[0]);
    expect(merged[1]).toMatchObject({
      id: "2",
      position: { x: 100, y: 200 },
      data: { label: "API", tech: "Next.js", description: "Secured with Zod" },
    });
  });

  it("preserves existing positions or computes grid fallbacks on full graph updates", () => {
    const currentNodes: Node[] = [
      { id: "1", position: { x: 42, y: 84 }, data: { label: "Existing" } },
    ];
    const incomingFull = [
      { id: "1", data: { label: "Updated Existing" } },
      { id: "2", data: { label: "Brand New Node" } },
    ] as unknown as Node[];

    const merged = mergeArchitectureNodes(currentNodes, incomingFull);
    expect(merged[0].position).toEqual({ x: 42, y: 84 });
    expect(merged[1].position).toEqual({ x: 420, y: 100 });
  });
});
