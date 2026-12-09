import { describe, it, expect } from "vitest";
import {
  PATCHED_PRISMA_SCHEMA,
  OPTIMIZED_PRISMA_SCHEMA,
  OPTIMIZED_UI_CODE,
} from "@/lib/codegen/remediation-templates";
import { generateSmartEnglishUiCode } from "@/lib/codegen/smart-templates";
import { generateProjectScaffoldFiles } from "@/app/actions/handover";

describe("Remediation & Fallback Template Contracts", () => {
  it("keeps Co-Pilot patched and optimized Prisma schemas Zero-Config SQLite compatible", () => {
    for (const schema of [PATCHED_PRISMA_SCHEMA, OPTIMIZED_PRISMA_SCHEMA]) {
      expect(schema).toContain('provider = "sqlite"');
      expect(schema).toContain("passwordHash");
      expect(schema).not.toContain('provider = "postgresql"');
      expect(schema).not.toContain("@db.Text");
    }
  });

  it("generates SQLite .env and TypeScript contracts when scaffolding remediation schemas", async () => {
    for (const prismaSchema of [PATCHED_PRISMA_SCHEMA, OPTIMIZED_PRISMA_SCHEMA]) {
      const files = await generateProjectScaffoldFiles({
        projectName: "Contract Check App",
        prismaSchema,
      });

      expect(files[".env"]).toContain('DATABASE_URL="file:./dev.db"');
      expect(files["src/types/index.ts"]).toContain("export interface User");
      expect(files["src/types/index.ts"]).toContain("export interface Ticket");
    }
  });

  it("includes Master-Detail inspection modal and zero phantom imports in OPTIMIZED_UI_CODE", () => {
    expect(OPTIMIZED_UI_CODE).toContain("selectedTicket");
    expect(OPTIMIZED_UI_CODE).toContain("setSelectedTicket");
    expect(OPTIMIZED_UI_CODE).not.toMatch(/from\s+["']@\/api\//);
    expect(OPTIMIZED_UI_CODE).not.toContain("next-auth/react");
  });

  it("includes Master-Detail modal, resilient fetch, and zero phantom imports in smart fallback UI", async () => {
    const code = await generateSmartEnglishUiCode("Customer feedback and ticket portal");

    expect(code).toContain("selectedItem");
    expect(code).toContain("setSelectedItem");
    expect(code).toContain('fetch("/api/endpoints")');
    expect(code).not.toMatch(/from\s+["']@\/api\//);
    expect(code).not.toContain("next-auth/react");
  });
});
