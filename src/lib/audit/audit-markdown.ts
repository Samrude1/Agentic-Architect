import { calculateGrade, type AuditFinding, type AuditReport } from "@/lib/audit/audit-engines";

/**
 * Formats an AuditReport into structured, readable GitHub Markdown.
 */
export function serializeAuditReportMarkdown(report: AuditReport): string {
  const icon = report.type === "security" ? "🛡️" : "⚡";
  const dateFormatted = new Date(report.timestamp || Date.now()).toLocaleString("en-US");

  const lines: string[] = [
    `# ${icon} ${report.title}`,
    "",
    `> **Report generated:** ${dateFormatted}  `,
    `> **Health Index:** ${report.score} / 100 (${report.score >= 85 ? "Excellent" : report.score >= 70 ? "Fair" : "Critical"})  `,
    `> **Grade:** **${report.grade}**  `,
    `> **Type:** ${report.type === "security" ? "OWASP Top 10 Security Audit" : "Code & Architecture Optimization"}`,
    "",
    "---",
    "",
    "## 📋 Summary",
    "",
    report.summary,
    "",
    "---",
    "",
    "## 🔍 Findings & Recommendations",
    "",
  ];

  if (!report.findings || report.findings.length === 0) {
    lines.push("_No specific findings reported._");
  } else {
    report.findings.forEach((finding, index) => {
      const typeBadge =
        finding.type === "critical"
          ? "🔴 **CRITICAL**"
          : finding.type === "warning"
          ? "🟡 **WARNING**"
          : finding.type === "success"
          ? "🟢 **PASS**"
          : "🔵 **INFO**";

      lines.push(`### ${index + 1}. ${finding.title}`);
      lines.push("");
      lines.push(`- **Status**: ${typeBadge}`);
      lines.push(`- **Description**: ${finding.detail}`);
      lines.push(`- **Recommended Action**: ${finding.recommendation}`);
      lines.push("");
    });
  }

  lines.push("---");
  lines.push("");
  lines.push("## 🤖 Next Steps (AI Agent Action Plan)");
  lines.push("");
  lines.push("1. **Review Recommendations**: Go through the critical and warning items listed above.");
  lines.push(
    "2. **Agent Remediation Plan**: Hand this report to the Agentic Architect AI Co-Pilot ('🚀 Hand to Agent to Fix')."
  );
  lines.push(
    "3. **Approve Plan**: Confirm the agent's proposed step-by-step remediation plan before applying code changes."
  );
  lines.push("4. **Update Data Gates**: Apply the Gate 1 (Prisma), Gate 2 (API), and Gate 3 (UI) updates.");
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
      ? "Security Audit (Security Check)"
      : "Performance & Code Optimization";

    const scoreMatch = markdown.match(/(?:Health Index|Terveysindeksi):\*\*\s*(\d+)/i);
    const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 75;

    const gradeMatch = markdown.match(/(?:Grade|Arvosana):\*\*\s*\*\*([A-Fa-f][+-]?)\*\*/i);
    const grade = (gradeMatch ? gradeMatch[1].toUpperCase() : calculateGrade(score)) as
      | "A"
      | "B"
      | "C"
      | "D"
      | "F";

    let summary = "";
    const summaryMarker = markdown.includes("## 📋 Summary")
      ? "## 📋 Summary"
      : "## 📋 Tiivistelmä";
    const summaryHeader = markdown.indexOf(summaryMarker);
    if (summaryHeader !== -1) {
      const afterSummary = markdown.slice(summaryHeader + summaryMarker.length);
      const nextDivider = afterSummary.indexOf("---");
      summary = (nextDivider !== -1 ? afterSummary.slice(0, nextDivider) : afterSummary).trim();
    }
    if (!summary) {
      summary = "Saved audit report loaded from disk.";
    }

    const findings: AuditFinding[] = [];
    const findingsSectionIdx =
      markdown.indexOf("## 🔍 Findings & Recommendations") !== -1
        ? markdown.indexOf("## 🔍 Findings & Recommendations")
        : markdown.indexOf("## 🔍 Löydökset ja toimenpidesuositukset");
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
        } else if (item.includes("PASS") || item.includes("SUCCESS") || item.includes("KUNNOSSA")) {
          findingType = "success";
        }

        const detailMatch = item.match(/-\s+\*\*(?:Description|Kuvaus)\*\*:\s*([\s\S]*?)(?=\n-\s+\*\*|$)/);
        const recMatch = item.match(
          /-\s+\*\*(?:Recommended Action|Suositeltu toimenpide)\*\*:\s*([\s\S]*?)(?=\n###|\n---|$)/
        );

        if (cleanTitle) {
          findings.push({
            id: `${type}-${idx + 1}`,
            type: findingType,
            title: cleanTitle,
            detail: detailMatch ? detailMatch[1].trim() : "See report details.",
            recommendation: recMatch ? recMatch[1].trim() : "Review recommendations.",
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
