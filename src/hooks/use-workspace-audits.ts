"use client";

import { useState, useEffect, useCallback } from "react";
import type { Node, Edge } from "@xyflow/react";
import {
  runSecurityAudit,
  runOptimizationAudit,
  getLatestAuditReportAction,
  type AuditReport,
} from "@/app/actions/audit";

interface UseWorkspaceAuditsOptions {
  currentProjectId?: string;
  currentProjectName?: string;
  nodes: Node[];
  edges: Edge[];
  prismaSchema: string;
  apiCode: string;
  uiCode: string;
}

/**
 * Manages cached security reports and execution state for OWASP Security
 * and Codebase Optimization audits.
 */
export function useWorkspaceAudits({
  currentProjectId,
  currentProjectName,
  nodes,
  edges,
  prismaSchema,
  apiCode,
  uiCode,
}: UseWorkspaceAuditsOptions) {
  const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizingStatus, setOptimizingStatus] = useState<string | null>(null);
  const [isAuditingSecurity, setIsAuditingSecurity] = useState(false);

  // Pre-load existing saved security audit report on mount so Security button opens instantly
  useEffect(() => {
    if (!currentProjectId) return;
    getLatestAuditReportAction(currentProjectId, "security")
      .then((res) => {
        if (res.success && res.report) {
          setAuditReport(res.report);
        }
      })
      .catch(() => {});
  }, [currentProjectId]);

  const handleSecurityClick = useCallback(async () => {
    if (isAuditingSecurity) return;
    if (auditReport && auditReport.type === "security") {
      setIsAuditModalOpen(true);
      return;
    }

    if (currentProjectId) {
      try {
        const res = await getLatestAuditReportAction(currentProjectId, "security");
        if (res.success && res.report) {
          setAuditReport(res.report);
          setIsAuditModalOpen(true);
          return;
        }
      } catch (err) {
        console.warn("Could not load cached security report:", err);
      }
    }

    setIsAuditingSecurity(true);
    try {
      const report = await runSecurityAudit(
        currentProjectId,
        JSON.stringify({ nodes, edges }),
        prismaSchema,
        apiCode
      );
      setAuditReport(report);
      setIsAuditModalOpen(true);
    } catch (err) {
      console.error("Security audit failed:", err);
    } finally {
      setIsAuditingSecurity(false);
    }
  }, [isAuditingSecurity, auditReport, currentProjectId, nodes, edges, prismaSchema, apiCode]);

  const executeOptimizationAudit = useCallback(async () => {
    if (isOptimizing) return;
    const targetLabel = currentProjectName?.trim()
      ? `projektin ${currentProjectName.trim()}`
      : "projektin";
    setIsOptimizing(true);
    setOptimizingStatus(`Käynnistetään optimointityökalu ja luetaan ${targetLabel} tiedostot...`);

    const t1 = setTimeout(() => {
      setOptimizingStatus(
        "Skannataan koodipohjan tiedostokokoja (> 1 000 riviä) ja tarkastetaan spagettikoodi..."
      );
    }, 400);

    const t2 = setTimeout(() => {
      setOptimizingStatus("Analysoidaan tietokantamallien yhdistelmäindeksit ja Next.js-välimuisti...");
    }, 900);

    try {
      const report = await runOptimizationAudit(
        currentProjectId,
        JSON.stringify({ nodes, edges }),
        prismaSchema,
        apiCode,
        uiCode
      );
      setOptimizingStatus("Analyysi valmis! Avataan optimointiraportti...");
      setAuditReport(report);
      setIsAuditModalOpen(true);
    } catch (err) {
      console.error("Optimization audit failed:", err);
      setOptimizingStatus("Optimointianalyysi epäonnistui.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setIsOptimizing(false);
      setTimeout(() => setOptimizingStatus(null), 1500);
    }
  }, [isOptimizing, currentProjectName, currentProjectId, nodes, edges, prismaSchema, apiCode, uiCode]);

  return {
    auditReport,
    isAuditModalOpen,
    setIsAuditModalOpen,
    isOptimizing,
    optimizingStatus,
    isAuditingSecurity,
    handleSecurityClick,
    executeOptimizationAudit,
  };
}
