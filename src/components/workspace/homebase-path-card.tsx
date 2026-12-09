"use client";

import { useState } from "react";
import { AlertCircle, Folder, FolderOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pickLocalFolderAction } from "@/app/actions/folder-picker";

interface HomebasePathCardProps {
  targetPath: string;
  setTargetPath: (path: string) => void;
  onSaveTargetPath: (overridePath?: string) => void | Promise<void>;
}

export function HomebasePathCard({
  targetPath,
  setTargetPath,
  onSaveTargetPath,
}: HomebasePathCardProps) {
  const [isBrowsing, setIsBrowsing] = useState(false);
  const [browseError, setBrowseError] = useState<string | null>(null);

  const handleBrowseFolder = async () => {
    setIsBrowsing(true);
    setBrowseError(null);
    try {
      const res = await pickLocalFolderAction(targetPath);
      if (res.success && res.path) {
        setTargetPath(res.path);
        await onSaveTargetPath(res.path);
      } else if (res.error && !res.cancelled) {
        setBrowseError(res.error);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kansioselaimen avaaminen epäonnistui.";
      setBrowseError(msg);
    } finally {
      setIsBrowsing(false);
    }
  };

  return (
    <div className="bg-background rounded-lg border p-4 shadow-sm space-y-3 flex-none">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <div className="flex items-center space-x-2 min-w-0">
          <Folder className="h-4 w-4 text-purple-500 shrink-0" />
          <h3 className="font-semibold text-xs sm:text-sm truncate">
            Projektin Kotikansio{" "}
            <span className="hidden md:inline text-muted-foreground font-normal">(Homebase)</span>
          </h3>
        </div>
        <span className="text-xs text-muted-foreground hidden sm:inline">
          Koodikannan juuripolku levyllä
        </span>
      </div>

      <div className="flex items-center space-x-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleBrowseFolder}
          disabled={isBrowsing}
          title="Valitse kotikansio Explorerista"
          aria-label="Avaa kansioselain (Explorer)"
          className="shrink-0 border-purple-500/30 hover:bg-purple-500/10 hover:border-purple-500/50"
        >
          {isBrowsing ? (
            <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
          ) : (
            <FolderOpen className="h-4 w-4 text-purple-500" />
          )}
        </Button>

        <Input
          value={targetPath}
          onChange={(e) => {
            setBrowseError(null);
            setTargetPath(e.target.value);
          }}
          placeholder="Esim. C:\Users\samru\DEVELOPER\PROJECTS\my-app"
          className="font-mono text-xs"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSaveTargetPath()}
          disabled={isBrowsing}
        >
          Aseta polku
        </Button>
      </div>

      {browseError && (
        <div
          role="alert"
          className="flex items-center gap-1.5 text-xs text-destructive font-medium"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{browseError}</span>
        </div>
      )}
    </div>
  );
}
