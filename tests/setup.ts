import { vi, beforeAll } from "vitest";

beforeAll(async () => {
  if (typeof window !== "undefined") {
    await import("@testing-library/jest-dom/vitest");
  }
});

// Mock Next.js cache revalidation globally in tests
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  unstable_cache: vi.fn((fn) => fn),
}));

// Polyfill DOMMatrix if needed by libraries
if (typeof global !== "undefined" && !(global as unknown as Record<string, unknown>).DOMMatrix) {
  (global as unknown as Record<string, unknown>).DOMMatrix = class DOMMatrix {};
}
if (typeof window !== "undefined" && !(window as unknown as Record<string, unknown>).DOMMatrix) {
  (window as unknown as Record<string, unknown>).DOMMatrix = (
    global as unknown as Record<string, unknown>
  ).DOMMatrix;
}
