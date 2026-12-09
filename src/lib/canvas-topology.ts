import type { Edge, Node } from "@xyflow/react";

/**
 * Filters out malformed edges missing valid source/target IDs and ensures
 * deterministic IDs and animated edge defaults.
 */
export function sanitizeEdges(rawEdges?: Edge[]): Edge[] {
  return (rawEdges || [])
    .filter(
      (e) =>
        e &&
        typeof e.source === "string" &&
        e.source.trim().length > 0 &&
        typeof e.target === "string" &&
        e.target.trim().length > 0
    )
    .map((e, idx) => ({
      ...e,
      id:
        e.id && typeof e.id === "string" && e.id.trim().length > 0
          ? e.id
          : `edge-${e.source}-${e.target}-${idx}`,
      animated: e.animated ?? true,
    }));
}

/**
 * Reconstructs standard 4-tier architecture edges from matching nodes when
 * explicit edges are empty or missing.
 */
export function generateFallbackEdges(currentNodes: Node[]): Edge[] {
  const getLabel = (n: Node) => String((n.data as { label?: string } | undefined)?.label || "");
  const webNode = currentNodes.find((n) => n.id === "1" || getLabel(n).includes("Web") || n.position?.y === 50);
  const apiNode = currentNodes.find((n) => n.id === "2" || getLabel(n).includes("Gateway") || n.id === "api-gateway");
  const authNode = currentNodes.find((n) => n.id === "auth-service" || getLabel(n).includes("Auth"));
  const feedbackNode = currentNodes.find((n) => n.id === "3" || getLabel(n).includes("Feedback"));
  const aiNode = currentNodes.find((n) => n.id === "4" || getLabel(n).includes("AI"));
  const notifNode = currentNodes.find((n) => n.id === "5" || getLabel(n).includes("Notification"));
  const dbNode = currentNodes.find(
    (n) => n.id === "6" || getLabel(n).includes("PostgreSQL") || getLabel(n).includes("Database")
  );
  const redisNode = currentNodes.find((n) => n.id === "7" || getLabel(n).includes("Redis"));
  const webhookNode = currentNodes.find((n) => n.id === "8" || getLabel(n).includes("Webhook"));

  const webId = webNode?.id || "1";
  const apiId = apiNode?.id || "2";
  const authId = authNode?.id || "auth-service";
  const fbId = feedbackNode?.id || "3";
  const aiId = aiNode?.id || "4";
  const notifId = notifNode?.id || "5";
  const dbId = dbNode?.id || "6";
  const redisId = redisNode?.id || "7";
  const whId = webhookNode?.id || "8";

  const fallback: Edge[] = [];
  if (webNode && apiNode) {
    fallback.push({ id: `e-${webId}-${apiId}`, source: webId, target: apiId, label: "HTTPS / REST", animated: true });
  }
  if (apiNode && authNode) {
    fallback.push({ id: `e-${apiId}-${authId}`, source: apiId, target: authId, label: "validateSession", animated: true });
  }
  if (apiNode && feedbackNode) {
    fallback.push({ id: `e-${apiId}-${fbId}`, source: apiId, target: fbId, label: "/api/feedback", animated: true });
  }
  if (apiNode && aiNode) {
    fallback.push({ id: `e-${apiId}-${aiId}`, source: apiId, target: aiId, label: "/api/ai", animated: true });
  }
  if (authNode && dbNode) {
    fallback.push({ id: `e-${authId}-${dbId}`, source: authId, target: dbId, label: "users / sessions", animated: true });
  }
  if (feedbackNode && dbNode) {
    fallback.push({ id: `e-${fbId}-${dbId}`, source: fbId, target: dbId, label: "CRUD / Prisma", animated: true });
  }
  if (feedbackNode && notifNode) {
    fallback.push({ id: `e-${fbId}-${notifId}`, source: fbId, target: notifId, label: "events", animated: true });
  }
  if (aiNode && redisNode) {
    fallback.push({ id: `e-${aiId}-${redisId}`, source: aiId, target: redisId, label: "cache / queue", animated: true });
  }
  if (notifNode && webhookNode) {
    fallback.push({ id: `e-${notifId}-${whId}`, source: notifId, target: whId, label: "webhooks / email", animated: true });
  }

  return fallback;
}

/**
 * Merges incoming AI architecture nodes into the current node list while preserving
 * sibling nodes during partial updates and guarding coordinate positions.
 * Pass `{ replace: true }` when deleting or replacing nodes in the full graph.
 */
export function mergeArchitectureNodes(
  currentNodes: Node[],
  incomingNodes: Node[],
  options?: { replace?: boolean }
): Node[] {
  const isPartialUpdate =
    !options?.replace && currentNodes.length > 0 && incomingNodes.length < currentNodes.length;

  if (isPartialUpdate) {
    const incomingMap = new Map(incomingNodes.map((n) => [n.id, n]));
    return currentNodes.map((existing) => {
      const incoming = incomingMap.get(existing.id);
      if (!incoming) return existing;
      const hasValidPos =
        incoming.position &&
        typeof incoming.position.x === "number" &&
        typeof incoming.position.y === "number";

      return {
        ...existing,
        ...incoming,
        data: { ...existing.data, ...incoming.data },
        position: hasValidPos ? incoming.position : existing.position,
      };
    });
  }

  return incomingNodes.map((n, idx) => {
    const existing = currentNodes.find((e) => e.id === n.id);
    const hasValidPos =
      n.position && typeof n.position.x === "number" && typeof n.position.y === "number";
    const validPosition = hasValidPos
      ? n.position
      : existing?.position || {
          x: 160 + (idx % 3) * 260,
          y: 100 + Math.floor(idx / 3) * 150,
        };

    return {
      ...n,
      position: validPosition,
    };
  });
}

/**
 * Drops any edges whose source or target node ID no longer exists in the node list.
 */
export function pruneDanglingEdges(edges: Edge[], nodes: Node[]): Edge[] {
  const validIds = new Set(nodes.map((n) => n.id));
  return edges.filter((e) => validIds.has(e.source) && validIds.has(e.target));
}
