import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    project: {
      findMany: vi.fn().mockResolvedValue([]),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { getProjects } from "@/app/actions/project";
import { getOpenRouterClient } from "@/lib/openrouter";

describe("Performance Optimizations", () => {
  const originalKey = process.env.OPENROUTER_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalKey;
    }
  });

  it("queries getProjects with lightweight column projection omitting heavy code blobs", async () => {
    await getProjects();

    expect(prisma.project.findMany).toHaveBeenCalledTimes(1);
    expect(prisma.project.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
        prompt: true,
      },
    });
  });

  it("returns null from getOpenRouterClient when API key is missing or placeholder", () => {
    delete process.env.OPENROUTER_API_KEY;
    expect(getOpenRouterClient()).toBeNull();

    process.env.OPENROUTER_API_KEY = "your-openrouter-key-here";
    expect(getOpenRouterClient()).toBeNull();
  });

  it("caches and reuses the OpenRouter client singleton for identical API keys", () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-perf-1";
    const first = getOpenRouterClient();
    const second = getOpenRouterClient();

    expect(first).not.toBeNull();
    expect(first).toBe(second);

    process.env.OPENROUTER_API_KEY = "sk-or-test-perf-2";
    const rotated = getOpenRouterClient();
    expect(rotated).not.toBeNull();
    expect(rotated).not.toBe(first);
  });
});
