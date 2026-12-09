"use client";

import { useState, useCallback } from "react";
import { updateProjectTargetPath } from "@/app/actions/project";
import { previewProjectFileWrite, writeProjectFileToDisk } from "@/app/actions/codegen";
import type { DiffResult } from "@/lib/diff";

export interface DiffDialogState {
  open: boolean;
  title: string;
  relativePath: string;
  fullPath?: string;
  diff: DiffResult | null;
  isLoadingPreview: boolean;
  isWriting: boolean;
  contentToWrite: string;
  writeResult?: {
    success: boolean;
    fullPath?: string;
    backupCreated?: boolean;
    backupPath?: string;
  } | null;
}

const INITIAL_DIFF_DIALOG: DiffDialogState = {
  open: false,
  title: "",
  relativePath: "",
  diff: null,
  isLoadingPreview: false,
  isWriting: false,
  contentToWrite: "",
  writeResult: null,
};

const PATH_TO_GATE: Record<string, "gate1" | "gate2" | "gate3"> = {
  "prisma/schema.prisma": "gate1",
  "src/app/api/endpoints/route.ts": "gate2",
  "src/components/features/dashboard.tsx": "gate3",
};

interface UseDiskDiffWriterOptions {
  currentProjectId?: string;
  targetPath: string;
  onGateSaved: (gate: "gate1" | "gate2" | "gate3") => void;
}

/**
 * Manages diff preview calculation, safe filesystem write execution,
 * automatic backup reporting, and transient status messages.
 */
export function useDiskDiffWriter({
  currentProjectId,
  targetPath,
  onGateSaved,
}: UseDiskDiffWriterOptions) {
  const [diffDialog, setDiffDialog] = useState<DiffDialogState>(INITIAL_DIFF_DIALOG);
  const [diskMessage, setDiskMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const showDiskMessage = useCallback(
    (type: "success" | "error", text: string, durationMs = 5000) => {
      setDiskMessage({ type, text });
      if (durationMs > 0) {
        setTimeout(() => setDiskMessage(null), durationMs);
      }
    },
    []
  );

  const handleOpenDiffPreview = useCallback(
    async (relativePath: string, content: string, title: string) => {
      if (!currentProjectId) {
        setDiskMessage({ type: "error", text: "Tallenna projekti ensin ennen levylle kirjoittamista." });
        return;
      }
      if (!targetPath.trim()) {
        setDiskMessage({
          type: "error",
          text: "Syötä projektin kotikansio (Project Homebase Directory) ensin.",
        });
        return;
      }
      if (!content.trim()) {
        setDiskMessage({ type: "error", text: "Ei kirjoitettavaa koodia." });
        return;
      }

      setDiffDialog({
        open: true,
        title,
        relativePath,
        fullPath: undefined,
        diff: null,
        isLoadingPreview: true,
        isWriting: false,
        contentToWrite: content,
        writeResult: null,
      });

      try {
        await updateProjectTargetPath(currentProjectId, targetPath);

        const previewRes = await previewProjectFileWrite(
          currentProjectId,
          relativePath,
          content
        );

        if (!previewRes.success || !previewRes.diff) {
          setDiffDialog((prev) => ({ ...prev, open: false }));
          setDiskMessage({
            type: "error",
            text: previewRes.error || "Esikatselun laskeminen epäonnistui.",
          });
          return;
        }

        setDiffDialog((prev) => ({
          ...prev,
          diff: previewRes.diff || null,
          fullPath: previewRes.fullPath,
          isLoadingPreview: false,
        }));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Esikatselu epäonnistui.";
        setDiffDialog((prev) => ({ ...prev, open: false }));
        setDiskMessage({ type: "error", text: msg });
      }
    },
    [currentProjectId, targetPath]
  );

  const handleConfirmDiffWrite = useCallback(async () => {
    if (!currentProjectId || !diffDialog.relativePath || !diffDialog.contentToWrite) {
      return;
    }

    setDiffDialog((prev) => ({ ...prev, isWriting: true }));
    try {
      const result = await writeProjectFileToDisk(
        currentProjectId,
        diffDialog.relativePath,
        diffDialog.contentToWrite
      );

      if (result.success) {
        const backupNote = result.backupCreated
          ? ` (Varmuuskopio tallennettu: ${result.backupPath})`
          : "";
        setDiskMessage({
          type: "success",
          text: `Tiedosto tallennettu onnistuneesti! (${result.fullPath})${backupNote}`,
        });
        setDiffDialog((prev) => ({
          ...prev,
          isWriting: false,
          writeResult: {
            success: true,
            fullPath: result.fullPath,
            backupCreated: result.backupCreated,
            backupPath: result.backupPath,
          },
        }));

        const matchedGate = PATH_TO_GATE[diffDialog.relativePath];
        if (matchedGate) {
          onGateSaved(matchedGate);
        }
      } else {
        setDiskMessage({
          type: "error",
          text: result.error || "Tiedoston kirjoitus epäonnistui.",
        });
        setDiffDialog((prev) => ({ ...prev, isWriting: false }));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Tiedoston kirjoitus epäonnistui.";
      setDiskMessage({ type: "error", text: msg });
      setDiffDialog((prev) => ({ ...prev, isWriting: false }));
    } finally {
      setTimeout(() => setDiskMessage(null), 8000);
    }
  }, [currentProjectId, diffDialog.relativePath, diffDialog.contentToWrite, onGateSaved]);

  return {
    diffDialog,
    setDiffDialog,
    isWritingToDisk: diffDialog.isWriting,
    diskMessage,
    showDiskMessage,
    handleOpenDiffPreview,
    handleConfirmDiffWrite,
  };
}
