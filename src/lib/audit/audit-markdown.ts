import { calculateGrade, type AuditFinding, type AuditReport } from "@/lib/audit/audit-engines";

/**
 * Formats an AuditReport into structured, readable GitHub Markdown.
 */
export function serializeAuditReportMarkdown(report: AuditReport): string {
  const icon = report.type === "security" ? "🛡️" : "⚡";
  const dateFormatted = new Date(report.timestamp || Date.now()).toLocaleString("fi-FI");

  const lines: string[] = [
    `# ${icon} ${report.title}`,
    "",
    `> **Raportti luotu:** ${dateFormatted}  `,
    `> **Terveysindeksi:** ${report.score} / 100 (${report.score >= 85 ? "Erinomainen" : report.score >= 70 ? "Tyydyttävä" : "Kriittinen"})  `,
    `> **Arvosana:** **${report.grade}**  `,
    `> **Tyyppi:** ${report.type === "security" ? "OWASP Top 10 Tietoturvatarkastus" : "Koodin & Arkkitehtuurin Optimointi"}`,
    "",
    "---",
    "",
    "## 📋 Tiivistelmä",
    "",
    report.summary,
    "",
    "---",
    "",
    "## 🔍 Löydökset ja toimenpidesuositukset",
    "",
  ];

  if (!report.findings || report.findings.length === 0) {
    lines.push("_Ei erillisiä löydöksiä raportoitu._");
  } else {
    report.findings.forEach((finding, index) => {
      const typeBadge =
        finding.type === "critical"
          ? "🔴 **KRIITTINEN (CRITICAL)**"
          : finding.type === "warning"
          ? "🟡 **HUOMIOITAVAA (WARNING)**"
          : finding.type === "success"
          ? "🟢 **KUNNOSSA (SUCCESS)**"
          : "🔵 **INFO**";

      lines.push(`### ${index + 1}. ${finding.title}`);
      lines.push("");
      lines.push(`- **Tila**: ${typeBadge}`);
      lines.push(`- **Kuvaus**: ${finding.detail}`);
      lines.push(`- **Suositeltu toimenpide**: ${finding.recommendation}`);
      lines.push("");
    });
  }

  lines.push("---");
  lines.push("");
  lines.push("## 🤖 Seuraavat askeleet (AI Agent Action Plan)");
  lines.push("");
  lines.push("1. **Tarkista suositukset**: Käy läpi yllä olevat kriittiset ja huomioitavat kohdat.");
  lines.push(
    "2. **Agentin korjaussuunnitelma**: Anna tämä raportti Agentic Architectin AI Co-Pilotille käsiteltäväksi ('🚀 Anna agentille korjattavaksi')."
  );
  lines.push(
    "3. **Hyväksy suunnitelma**: Vahvista agentin ehdottama vaiheittainen korjaussuunnitelma ennen koodimuutoksia."
  );
  lines.push("4. **Päivitä Data Gatet**: Suorita Gate 1 (Prisma), Gate 2 (API) ja Gate 3 (UI) päivitykset.");
  lines.push("");

  return lines.join("\n");
}

/**
 * Parses a saved markdown audit report back into an AuditReport object.
 */
export function deserializeAuditReportMarkdown(
  markdown: string,
  type: "security" | "optimization"
): AuditReport | null {
  try {
    const titleMatch = markdown.match(/^#\s+(?:🛡️|⚡)?\s*(.+)$/m);
    const title = titleMatch
      ? titleMatch[1].trim()
      : type === "security"
      ? "Tietoturva-auditointi (Security Check)"
      : "Suorituskyky & Koodin Optimointi";

    const scoreMatch = markdown.match(/Terveysindeksi:\*\*\s*(\d+)/i);
    const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 75;

    const gradeMatch = markdown.match(/Arvosana:\*\*\s*\*\*([A-Fa-f][+-]?)\*\*/i);
    const grade = (gradeMatch ? gradeMatch[1].toUpperCase() : calculateGrade(score)) as
      | "A"
      | "B"
      | "C"
      | "D"
      | "F";

    let summary = "";
    const summaryHeader = markdown.indexOf("## 📋 Tiivistelmä");
    if (summaryHeader !== -1) {
      const afterSummary = markdown.slice(summaryHeader + "## 📋 Tiivistelmä".length);
      const nextDivider = afterSummary.indexOf("---");
      summary = (nextDivider !== -1 ? afterSummary.slice(0, nextDivider) : afterSummary).trim();
    }
    if (!summary) {
      summary = "Tallennettu audit-raportti ladattu levyltä.";
    }

    const findings: AuditFinding[] = [];
    const findingsSectionIdx = markdown.indexOf("## 🔍 Löydökset ja toimenpidesuositukset");
    if (findingsSectionIdx !== -1) {
      const findingsContent = markdown.slice(findingsSectionIdx);
      const endIdx = findingsContent.indexOf("\n## ");
      const sectionToParse = endIdx > 0 ? findingsContent.slice(0, endIdx) : findingsContent;

      const items = sectionToParse.split(/\n###\s+/);
      items.shift();

      items.forEach((item, idx) => {
        const lines = item.split("\n");
        const cleanTitle = (lines[0] || "").replace(/^\d+\.\s*/, "").trim();

        let findingType: AuditFinding["type"] = "info";
        if (item.includes("CRITICAL") || item.includes("KRIITTINEN")) {
          findingType = "critical";
        } else if (item.includes("WARNING") || item.includes("HUOMIOITAVAA")) {
          findingType = "warning";
        } else if (item.includes("SUCCESS") || item.includes("KUNNOSSA")) {
          findingType = "success";
        }

        const detailMatch = item.match(/-\s+\*\*Kuvaus\*\*:\s*([\s\S]*?)(?=\n-\s+\*\*|$)/);
        const recMatch = item.match(
          /-\s+\*\*Suositeltu toimenpide\*\*:\s*([\s\S]*?)(?=\n###|\n---|$)/
        );

        if (cleanTitle) {
          findings.push({
            id: `${type}-${idx + 1}`,
            type: findingType,
            title: cleanTitle,
            detail: detailMatch ? detailMatch[1].trim() : "Katso raportin tiedot.",
            recommendation: recMatch ? recMatch[1].trim() : "Tarkista suositukset.",
          });
        }
      });
    }

    return {
      type,
      title,
      score,
      grade,
      summary,
      findings,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    console.error("Failed to parse audit report markdown:", err);
    return null;
  }
}
