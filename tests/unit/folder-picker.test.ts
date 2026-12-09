import path from "path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const execFileMock = vi.fn();

vi.mock("child_process", () => ({
  execFile: (...args: unknown[]) => execFileMock(...args),
}));

import { pickLocalFolderAction } from "@/app/actions/folder-picker";

describe("Native Folder Picker Action (pickLocalFolderAction)", () => {
  const originalVercel = process.env.VERCEL;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.VERCEL;
  });

  afterEach(() => {
    if (originalVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = originalVercel;
    }
  });

  it("returns validated normalized path when user selects a valid folder", async () => {
    const expected = path.resolve("./sandbox/todo-app");
    execFileMock.mockImplementation(
      (_cmd: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
        cb(null, `${expected}\n`, "");
      }
    );

    const res = await pickLocalFolderAction();
    expect(res).toEqual({ success: true, path: expected });
    expect(execFileMock).toHaveBeenCalledTimes(1);
  });

  it("returns cancelled=true when user closes the folder dialog without choosing", async () => {
    execFileMock.mockImplementation(
      (_cmd: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
        cb(null, "", "");
      }
    );

    const res = await pickLocalFolderAction();
    expect(res).toEqual({ success: false, cancelled: true });
  });

  it("rejects forbidden system folders returned by the dialog", async () => {
    const forbidden = process.platform === "win32" ? "C:\\Windows" : "/etc";
    execFileMock.mockImplementation(
      (_cmd: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
        cb(null, forbidden, "");
      }
    );

    const res = await pickLocalFolderAction();
    expect(res.success).toBe(false);
    expect(res.error).toContain("estetty turvallisuussyistä");
  });

  it("blocks OS folder dialog in hosted cloud environments like Vercel", async () => {
    process.env.VERCEL = "1";

    const res = await pickLocalFolderAction();
    expect(res.success).toBe(false);
    expect(res.error).toContain("paikallisessa kehitysympäristössä");
    expect(execFileMock).not.toHaveBeenCalled();
  });
});
