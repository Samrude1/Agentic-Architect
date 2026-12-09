"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { ArchitectureCanvas } from "@/components/architecture-canvas";

export type LazyArchitectureCanvasProps = ComponentProps<typeof ArchitectureCanvas>;

/**
 * Client-only lazy-loaded React Flow canvas with fixed-height skeleton fallback
 * to prevent SSR hydration mismatch, CLS, and main-thread bundle bloat.
 */
export const LazyArchitectureCanvas = dynamic(
  () => import("@/components/architecture-canvas").then((m) => m.ArchitectureCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 w-full h-full min-h-[450px] border rounded-md bg-muted/20 animate-pulse flex items-center justify-center text-sm text-muted-foreground">
        Ladataan arkkitehtuurikangasta...
      </div>
    ),
  }
);
