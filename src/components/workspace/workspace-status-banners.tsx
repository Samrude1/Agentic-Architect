"use client";

import { ArrowRight, HardDrive, Loader2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkspaceTab } from "@/components/workspace/workspace-header";

export interface AgentCodeNotification {
  gate: "gate1" | "gate2" | "gate3";
  label: string;
  summary: string;
  timestamp: number;
}

interface WorkspaceStatusBannersProps {
  isOptimizing: boolean;
  optimizingStatus: string | null;
  isAuditingSecurity: boolean;
  agentCodeNotification: AgentCodeNotification | null;
  activeTab: WorkspaceTab;
  onWriteGateToDisk: (gate: "gate1" | "gate2" | "gate3") => void;
  onNavigateToGate: (gate: "gate1" | "gate2" | "gate3") => void;
  onDismissNotification: () => void;
}

const GATE_TO_TAB: Record<"gate1" | "gate2" | "gate3", WorkspaceTab> = {
  gate1: "schema",
  gate2: "api",
  gate3: "ui",
};

/**
 * Renders live background status banners for optimization audits, security audits,
 * and Co-Pilot live gate code updates.
 */
export function WorkspaceStatusBanners({
  isOptimizing,
  optimizingStatus,
  isAuditingSecurity,
  agentCodeNotification,
  activeTab,
  onWriteGateToDisk,
  onNavigateToGate,
  onDismissNotification,
}: WorkspaceStatusBannersProps) {
  const isViewingNotifiedGate =
    agentCodeNotification !== null && GATE_TO_TAB[agentCodeNotification.gate] === activeTab;

  return (
    <>
      {isOptimizing && (
        <div className="mx-4 mt-3 mb-1 p-3.5 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent border border-amber-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-500 shrink-0 relative">
              <Zap className="h-5 w-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-foreground flex items-center gap-2">
                <span>⚡ Ammattimainen koodin optimointityökalu käynnissä</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-semibold border border-amber-500/30 uppercase tracking-wider">
                  Live Audit
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                {optimizingStatus || "Skannataan koodipohjaa taustalla..."}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 w-full sm:w-64 shrink-0">
            <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden border border-border/40 relative">
              <div className="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500 animate-pulse rounded-full w-3/4" />
            </div>
            <Loader2 className="h-4 w-4 text-amber-500 animate-spin shrink-0" />
          </div>
        </div>
      )}

      {isAuditingSecurity && (
        <div className="mx-4 mt-3 mb-1 p-3.5 bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-transparent border border-purple-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-500 shrink-0 relative">
              <ShieldCheck className="h-5 w-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500"></span>
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-foreground flex items-center gap-2">
                <span>🛡️ OWASP Tietoturva-auditointi käynnissä</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-600 dark:text-purple-400 font-semibold border border-purple-500/30 uppercase tracking-wider">
                  Live Security Check
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                Tarkastetaan autentikaatio, syötevalidointi ja tietoturvariskit...
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3 w-full sm:w-64 shrink-0">
            <div className="w-full bg-muted/60 h-2 rounded-full overflow-hidden border border-border/40 relative">
              <div className="h-full bg-gradient-to-r from-purple-500 via-indigo-400 to-purple-500 animate-pulse rounded-full w-3/4" />
            </div>
            <Loader2 className="h-4 w-4 text-purple-500 animate-spin shrink-0" />
          </div>
        </div>
      )}

      {agentCodeNotification && (
        <div className="mx-4 mt-3 mb-1 p-3.5 bg-gradient-to-r from-purple-500/15 via-indigo-500/10 to-emerald-500/10 border-2 border-purple-500/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400 shrink-0">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="text-xs font-bold text-foreground flex items-center gap-2 flex-wrap">
                <span>⚡ Co-Pilot päivitti koodin:</span>
                <span className="text-purple-400 font-extrabold">{agentCodeNotification.label}</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold">
                  Odottaa tallennusta levylle
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">{agentCodeNotification.summary}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            {isViewingNotifiedGate ? (
              <Button
                onClick={() => onWriteGateToDisk(agentCodeNotification.gate)}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-9 px-4 flex items-center gap-1.5 shadow-md"
              >
                <HardDrive className="h-3.5 w-3.5" />
                <span>Tallenna muutokset levylle</span>
              </Button>
            ) : (
              <Button
                onClick={() => onNavigateToGate(agentCodeNotification.gate)}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs h-9 px-4 flex items-center gap-1.5 shadow-md"
              >
                <span>Siirry Gateen ja tallenna</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
            <button
              onClick={onDismissNotification}
              className="text-xs text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-lg hover:bg-muted"
            >
              Sulje
            </button>
          </div>
        </div>
      )}
    </>
  );
}
