"use server";

import fs from "fs";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import { validateProjectTargetPath } from "@/lib/path-security";

export interface FolderPickResult {
  success: boolean;
  path?: string;
  cancelled?: boolean;
  error?: string;
}

const WINDOWS_FOLDER_PICKER_SCRIPT = [
  "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8",
  "Add-Type -AssemblyName System.Windows.Forms",
  "$owner = New-Object System.Windows.Forms.Form",
  "$owner.TopMost = $true",
  "$dialog = New-Object System.Windows.Forms.FolderBrowserDialog",
  '$dialog.Description = "Select Project Homebase Directory"',
  "$dialog.ShowNewFolderButton = $true",
  "if ($env:AGENTIC_PICKER_INIT_DIR -and (Test-Path -LiteralPath $env:AGENTIC_PICKER_INIT_DIR)) {",
  "  $dialog.SelectedPath = $env:AGENTIC_PICKER_INIT_DIR",
  "}",
  "try {",
  "  $result = $dialog.ShowDialog($owner)",
  "  if ($result -eq [System.Windows.Forms.DialogResult]::OK -and $dialog.SelectedPath) {",
  "    [Console]::Write($dialog.SelectedPath)",
  "  }",
  "} finally {",
  "  $dialog.Dispose()",
  "  $owner.Dispose()",
  "}",
].join("\n");

function resolveInitialPickerDirectory(currentPath?: string): string {
  const trimmed = currentPath?.trim();
  if (trimmed) {
    const resolved = path.resolve(trimmed);
    if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
      return resolved;
    }
    const parent = path.dirname(resolved);
    if (fs.existsSync(parent) && fs.statSync(parent).isDirectory()) {
      return parent;
    }
  }

  const workspaceParent = path.dirname(process.cwd());
  if (fs.existsSync(workspaceParent) && fs.statSync(workspaceParent).isDirectory()) {
    return workspaceParent;
  }

  return os.homedir();
}

function getPlatformPickerCommand(): { command: string; args: string[] } | null {
  if (process.platform === "win32") {
    return {
      command: "powershell.exe",
      args: ["-NoProfile", "-NonInteractive", "-STA", "-Command", WINDOWS_FOLDER_PICKER_SCRIPT],
    };
  }

  if (process.platform === "darwin") {
    return {
      command: "osascript",
      args: ["-e", 'POSIX path of (choose folder with prompt "Select Project Homebase Directory")'],
    };
  }

  if (process.platform === "linux") {
    return {
      command: "zenity",
      args: ["--file-selection", "--directory", "--title=Select Project Homebase Directory"],
    };
  }

  return null;
}

function execFilePromise(
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execFile(
      command,
      args,
      { windowsHide: true, timeout: 120_000, env },
      (error, stdout, stderr) => {
        if (error) {
          const enriched = Object.assign(error, {
            stdout: typeof stdout === "string" ? stdout : "",
            stderr: typeof stderr === "string" ? stderr : "",
          });
          reject(enriched);
          return;
        }
        resolve({
          stdout: typeof stdout === "string" ? stdout : "",
          stderr: typeof stderr === "string" ? stderr : "",
        });
      }
    );
  });
}

/**
 * Opens the native OS folder picker dialog in local development and returns a
 * security-validated project homebase directory path.
 */
export async function pickLocalFolderAction(currentPath?: string): Promise<FolderPickResult> {
  if (process.env.VERCEL || process.env.NETLIFY || (process.env.CI && !process.env.VITEST)) {
    return {
      success: false,
      error: "Folder picker is only available in local development. Please enter the path manually.",
    };
  }

  const picker = getPlatformPickerCommand();
  if (!picker) {
    return {
      success: false,
      error: "Folder picker is not supported on this operating system. Please enter the path manually.",
    };
  }

  const initialDir = resolveInitialPickerDirectory(currentPath);

  let stdout = "";
  try {
    const result = await execFilePromise(picker.command, picker.args, {
      ...process.env,
      AGENTIC_PICKER_INIT_DIR: initialDir,
    });
    stdout = result.stdout;
  } catch (err: unknown) {
    const execErr = err as { code?: number; stdout?: string; stderr?: string; message?: string };
    const errOut = typeof execErr?.stdout === "string" ? execErr.stdout.trim() : "";
    const errText = typeof execErr?.stderr === "string" ? execErr.stderr.trim() : "";

    if (!errOut && (execErr?.code === 1 || !errText)) {
      return { success: false, cancelled: true };
    }

    return {
      success: false,
      error: execErr?.message || "Failed to open folder picker.",
    };
  }

  const selected = stdout.trim();
  if (!selected) {
    return { success: false, cancelled: true };
  }

  const validation = validateProjectTargetPath(selected);
  if (!validation.isValid || !validation.normalizedPath) {
    return {
      success: false,
      error: validation.error || "Selected folder is not a valid homebase directory.",
    };
  }

  return {
    success: true,
    path: validation.normalizedPath,
  };
}
