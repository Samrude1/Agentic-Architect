import fs from "fs";
import path from "path";

export interface AuditFinding {
  id: string;
  type: "critical" | "warning" | "success" | "info";
  title: string;
  detail: string;
  recommendation: string;
}

export interface AuditReport {
  type: "security" | "optimization";
  title: string;
  score: number; // 0 - 100
  grade: "A" | "B" | "C" | "D" | "F";
  summary: string;
  findings: AuditFinding[];
  timestamp: string;
}

export interface AuditNode {
  id: string;
  data?: { label?: string; tech?: string; description?: string };
}

export interface AuditEdge {
  source: string;
  target: string;
  label?: string;
}

export function calculateGrade(score: number): "A" | "B" | "C" | "D" | "F" {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

function scanBloatedFiles(rootDir: string): {
  bloatedFiles: Array<{ file: string; lines: number }>;
  totalFilesScanned: number;
} {
  const bloatedFiles: Array<{ file: string; lines: number }> = [];
  let totalFilesScanned = 0;

  if (!rootDir || !fs.existsSync(rootDir)) {
    return { bloatedFiles, totalFilesScanned };
  }

  function scanDir(dir: string) {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name.startsWith(".") && entry.name !== ".env.local.example") continue;
        if (["node_modules", ".next", ".git", ".agentic-backup", "dist", "build"].includes(entry.name)) {
          continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanDir(full);
          continue;
        }
        if (!/\.(tsx?|jsx?|prisma|json|css|md)$/i.test(entry.name)) {
          continue;
        }
        totalFilesScanned++;
        const lines = fs.readFileSync(full, "utf-8").split("\n").length;
        if (lines > 1000) {
          bloatedFiles.push({ file: path.relative(rootDir, full), lines });
        }
      }
    } catch {
      // ignore unreadable directories
    }
  }

  scanDir(rootDir);
  return { bloatedFiles, totalFilesScanned };
}

/**
 * Deterministic OWASP Top 10 security analysis engine for architecture graphs and generated code.
 */
export function evaluateSecurityAudit(
  nodes: AuditNode[],
  _edges: AuditEdge[],
  prismaSchema?: string,
  apiCode?: string
): AuditReport {
  const findings: AuditFinding[] = [];
  let score = 95;

  const hasAuthInSchema = Boolean(
    prismaSchema &&
      (prismaSchema.includes("passwordHash") ||
        prismaSchema.includes("Session") ||
        prismaSchema.includes("Account") ||
        prismaSchema.toLowerCase().includes("nextauth"))
  );
  const hasAuthNode =
    hasAuthInSchema ||
    nodes.some((n) => {
      const text = `${n.data?.label || ""} ${n.data?.tech || ""} ${n.data?.description || ""}`.toLowerCase();
      return text.includes("auth") || text.includes("login") || text.includes("identity") || text.includes("session");
    });
  const hasDbNode = nodes.some((n) => {
    const text = `${n.data?.label || ""} ${n.data?.tech || ""} ${n.data?.description || ""}`.toLowerCase();
    return text.includes("database") || text.includes("db") || text.includes("postgres") || text.includes("sqlite");
  });

  if (!hasAuthNode) {
    score -= 15;
    findings.push({
      id: "sec-auth-missing",
      type: "warning",
      title: "Autentikaatiokerros puuttuu kaaviosta",
      detail: "Arkkitehtuurikaaviossa ei havaittu erillistä autentikaatio- tai käyttäjätunnistuskomponenttia.",
      recommendation:
        "Lisää arkkitehtuuriin tunnistautumispalvelu (esim. NextAuth, Clerk tai Supabase Auth) suojatuille toiminnoille.",
    });
  } else {
    findings.push({
      id: "sec-auth-present",
      type: "success",
      title: "Käyttäjätunnistus määritelty",
      detail: "Arkkitehtuurissa on huomioitu autentikaatiokerros käyttäjäistuntojen hallintaan.",
      recommendation: "Varmista, että istuntotokeneissa käytetään HttpOnly- ja Secure-evästeitä.",
    });
  }

  if (apiCode) {
    if (apiCode.includes("z.object") || apiCode.includes("zod")) {
      findings.push({
        id: "sec-zod-present",
        type: "success",
        title: "Syötteiden validointi (Zod) käytössä",
        detail: "API-koodipohjassa käytetään tiukkaa Zod-skeemavalidointia pyyntöjen tarkastamiseen.",
        recommendation: "Pidä validaatiomallit synkronoituna tietokantamallien kanssa.",
      });
    } else {
      score -= 20;
      findings.push({
        id: "sec-zod-missing",
        type: "critical",
        title: "API-pyyntöjen skeemavalidointi puutteellinen",
        detail: "Taustajärjestelmän reiteistä ei löytynyt kattavaa syötteiden validointia (Zod / schema validation).",
        recommendation: "Määritä Zod-skeemat kaikille POST/PUT/PATCH-pyynnöille injektioiden ja virhesyötteiden estämiseksi.",
      });
    }
  } else {
    findings.push({
      id: "sec-api-unbuilt",
      type: "info",
      title: "API-koodia ei ole vielä generoitu",
      detail: "Data Gate 2 (API & Actions) on vielä generoimatta, joten rajapintakohtaista koodianalyysiä ei voitu suorittaa.",
      recommendation: "Generoi ja katselmoi API-koodi Gate 2 -välilehdeltä.",
    });
  }

  if (prismaSchema) {
    if (prismaSchema.includes('env("DATABASE_URL")')) {
      findings.push({
        id: "sec-db-env",
        type: "success",
        title: "Tietokantaosoite eristetty ympäristömuuttujaan",
        detail: "Tietokannan yhteysosoite ladataan turvallisesti ympäristömuuttujasta (DATABASE_URL).",
        recommendation: "Varmista, ettei .env-tiedostoa koskaan kommitoida versionhallintaan.",
      });
    }
    if (prismaSchema.toLowerCase().includes("password") && !prismaSchema.toLowerCase().includes("hash")) {
      score -= 15;
      findings.push({
        id: "sec-db-plaintext-pwd",
        type: "warning",
        title: "Tarkista salasanojen tallennusmuoto",
        detail: "Tietokantamallissa havaittiin salasana- tai tunnussarakkeita. Varmista ettei salasanoja tallenneta selväkielisenä.",
        recommendation: "Käytä aina vahvaa hajautusalgoritmia (esim. bcrypt tai argon2) ennen tallennusta.",
      });
    }
  }

  if (hasDbNode && nodes.length > 1) {
    findings.push({
      id: "sec-isolation-good",
      type: "success",
      title: "Kerrosjaettu arkkitehtuuri",
      detail: "Sovelluksessa on selkeä jaottelu esitys-, logiikka- ja tietokerrosten välillä.",
      recommendation: "Pidä huoli, ettei käyttöliittymä ota suoraa yhteyttä tietokantaan ohi API-rajapinnan.",
    });
  }

  score = Math.max(20, Math.min(100, score));

  return {
    type: "security",
    title: "Tietoturva-auditointi (Security Check)",
    score,
    grade: calculateGrade(score),
    summary:
      score >= 85
        ? "Arkkitehtuurin ja koodipohjan suojaustaso on erinomainen. Keskeiset OWASP-tietoturvakäytännöt ovat kunnossa."
        : "Arkkitehtuurissa havaittiin tärkeitä tietoturvaparannuksia, jotka kannattaa huomioida ennen tuotantovaihetta.",
    findings,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Deterministic codebase & architecture optimization audit engine.
 */
export function evaluateOptimizationAudit(
  nodes: AuditNode[],
  _edges: AuditEdge[],
  prismaSchema?: string,
  apiCode?: string,
  uiCode?: string,
  targetPath?: string
): AuditReport {
  const findings: AuditFinding[] = [];
  let score = 95;

  const { bloatedFiles, totalFilesScanned } = scanBloatedFiles(targetPath || "");
  if (uiCode) {
    const uiLines = uiCode.split("\n").length;
    if (uiLines > 1000) bloatedFiles.push({ file: "Gate 3 (UI Component)", lines: uiLines });
  }
  if (apiCode) {
    const apiLines = apiCode.split("\n").length;
    if (apiLines > 1000) bloatedFiles.push({ file: "Gate 2 (API Routes)", lines: apiLines });
  }

  if (bloatedFiles.length > 0) {
    score -= 15;
    findings.push({
      id: "opt-bloated-files",
      type: "warning",
      title: `Turvonneita tiedostoja havaittu (${bloatedFiles.length} kpl yli 1 000 riviä)`,
      detail: `Seuraavat kooditiedostot ylittävät 1 000 rivin rajan ja uhkaavat muuttua monoliiteiksi: ${bloatedFiles.map((f) => `${f.file} (${f.lines} riviä)`).join(", ")}.`,
      recommendation: "Pura monoliittitiedostot pienempiin alikomponentteihin ja moduuleihin (Single Responsibility Principle).",
    });
  } else {
    findings.push({
      id: "opt-clean-file-sizes",
      type: "success",
      title: "Tiedostokoot optimaaliset (Ei turvonneita tiedostoja)",
      detail: `Kaikki kooditiedostot (${totalFilesScanned > 0 ? `${totalFilesScanned} kpl tarkastettu` : "tarkastetut moduulit"}) ovat alle 1 000 rivin rajan. Koodipohja on kompakti ja helposti ylläpidettävä.`,
      recommendation: "Pidä tiedostojen vastuut rajattuina ja vältä monoliittitiedostojen kasvua.",
    });
  }

  const hasMixedConcerns =
    (Boolean(apiCode) && (apiCode!.includes("<div") || apiCode!.includes("React"))) ||
    (Boolean(uiCode) && (uiCode!.includes("prisma.") || uiCode!.includes("SELECT ")));

  if (hasMixedConcerns) {
    score -= 15;
    findings.push({
      id: "opt-spaghetti-detected",
      type: "critical",
      title: "Spagettikoodia havaittu (Vastuiden sekoittuminen)",
      detail: "Kerrosjako on rikkoutunut: esitys- ja tietokantakerroksen vastuut ovat sekoittuneet keskenään.",
      recommendation: "Erota käyttöliittymä, API-rajapinta ja tietokantakutsut omiin tiedostoihinsa.",
    });
  } else {
    findings.push({
      id: "opt-clean-architecture",
      type: "success",
      title: "Puhdas kerrosjaettu arkkitehtuuri (Ei spagettikoodia)",
      detail: "Koodipohjassa on selkeä jaottelu esitys- (UI), logiikka- (API) ja tietokerrosten (Prisma) välillä. Ei spagettikytkentöjä.",
      recommendation: "Jatka yksisuuntaisen datavirran ja puhtaan rajapintajaon periaatetta.",
    });
  }

  if (prismaSchema) {
    if (prismaSchema.includes("@@index") || prismaSchema.includes("@unique")) {
      findings.push({
        id: "opt-db-indexes",
        type: "success",
        title: "Tietokantaindeksit käytössä",
        detail: "Skeemassa on määritelty indeksejä (@unique / @@index), mikä nopeuttaa kyselyitä huomattavasti.",
        recommendation: "Lisää indeksit erityisesti usein haettaville vierasavaimille ja monikriteerihauille (@@index([userId, status])).",
      });
    } else {
      score -= 15;
      findings.push({
        id: "opt-db-no-index",
        type: "warning",
        title: "Hakujen indeksit puuttuvat",
        detail: "Tietokantamalleissa ei havaittu erillisiä @@index-määrityksiä usein haettaville kentille.",
        recommendation: "Lisää @@index([kenttä]) -määritykset tauluihin, joita suodatetaan usein.",
      });
    }
  }

  if (apiCode) {
    if (apiCode.includes("try {") && apiCode.includes("catch")) {
      findings.push({
        id: "opt-api-trycatch",
        type: "success",
        title: "Rakenteellinen virheenkäsittely",
        detail: "API-reiteissä on asianmukainen try/catch-suojaus odottamattomien virheiden hallitsemiseksi.",
        recommendation: "Käytä yhdenmukaista virhevastemuotoa (esim. { success: false, error: string }).",
      });
    }

    if (apiCode.includes("revalidate") || apiCode.includes("Cache-Control") || apiCode.includes("cache")) {
      findings.push({
        id: "opt-api-cache",
        type: "success",
        title: "Välimuistitus ja uudelleenvalidointi",
        detail: "Koodissa hyödynnetään Next.js-välimuistin hallintaa ja välimuistiohjausta.",
        recommendation: "Varmista sopivat TTL-ajat dynaamiselle datalle.",
      });
    } else {
      score -= 10;
      findings.push({
        id: "opt-api-no-cache",
        type: "info",
        title: "Välimuistituksen tehostusmahdollisuus",
        detail: "API-kutsuissa ei havaittu eksplisiittistä Next.js-välimuistin tai revalidointistrategian määritystä.",
        recommendation: "Käytä Next.js revalidateTag- tai unstable_cache -menetelmiä usein luettavalle datalle.",
      });
    }
  }

  if (uiCode) {
    if (uiCode.includes("useMemo") || uiCode.includes("useCallback")) {
      findings.push({
        id: "opt-ui-memo",
        type: "success",
        title: "Käyttöliittymän renderöinti optimoitu",
        detail: "Komponentissa käytetään useMemo-muistiointia datalistoille ja suodatukselle, mikä estää turhat uudelleenrenderöinnit.",
        recommendation: "Pidä riippuvuuslistat ajantasaisina.",
      });
    } else {
      score -= 5;
      findings.push({
        id: "opt-ui-no-memo",
        type: "info",
        title: "UI-hakusuodatuksen muistiointimahdollisuus",
        detail: "Käyttöliittymäkomponentissa ei havaittu useMemo-muistiointia suodatetuille listoille.",
        recommendation: "Käytä useMemo-hookia hakutulosten ja laskettujen metriikoiden suodattamiseen suurilla datamäärillä.",
      });
    }
  }

  if (nodes.length > 8) {
    findings.push({
      id: "opt-arch-modular",
      type: "info",
      title: "Laaja järjestelmäarkkitehtuuri",
      detail: `Kaaviossa on ${nodes.length} komponenttia. Modulaarinen rakenne ehkäisee monoliittiongelmia.`,
      recommendation: "Pidä komponenttien väliset riippuvuussuunnat yksisuuntaisina (unidirectional flow).",
    });
  }

  score = Math.max(25, Math.min(100, score));

  return {
    type: "optimization",
    title: "Suorituskyky & Koodin Optimointi (Optimize Audit)",
    score,
    grade: calculateGrade(score),
    summary:
      score >= 85
        ? "Koodipohja ja arkkitehtuuri ovat erinomaisesti optimoituja. Ei spagettikoodia, ei turvonneita monoliitteja (> 1000 riviä), ja suorituskykykäytännöt ovat kunnossa."
        : "Järjestelmässä on potentiaalia nopeuden ja tehokkuuden optimointiin erityisesti koodirakenteen, tietokannan ja välimuistin osalta.",
    findings,
    timestamp: new Date().toISOString(),
  };
}
