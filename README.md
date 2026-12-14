# Agentic Architect 🏛️

[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)](https://github.com/Samrude1/Agentic-Architect)
[![Status](https://img.shields.io/badge/Status-Production--Ready%20Architecture-emerald.svg)](https://github.com/Samrude1/Agentic-Architect)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-83%20Passing%20(100%25)-brightgreen.svg)](./tests/)
[![Security](https://img.shields.io/badge/Security-OWASP%20Grade%20A-brightgreen.svg)](./.agents/blueprint/SECURITY_AUDIT.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

> **Deterministinen tekoälyavusteinen arkkitehtuuri- ja koodigenerointialusta** ohjelmistoarkkitehdeille, teknisille perustajille ja yksinkehittäjille. Muuntaa selkokieliset vaatimusmäärittelyt ja dokumentit interaktiivisiksi 4-tasoisiksi järjestelmäkaavioiksi, Prisma-skeemoiksi, Next.js API-reiteiksi ja React 19 -käyttöliittymäkomponenteiksi tiukkojen ihminen-silmukassa-laatuporttien kautta.
>
> *Huom: Sovelluksen käyttöliittymä ja projektin dokumentaatio ovat suomenkielisiä.*

---

### 📑 Strateginen ja tekninen dokumentaatio
> Katso koko dokumentaation lukujärjestys ja roolikohtaiset oppaat: **[📚 docs/README.md](docs/README.md)**

- 🏛️ **[01 — Master Executive Brief (FI)](docs/01-master-brief-agentic-suite.md)** — Kokoava strateginen pääteos: Agentic Engineering Suite (Part 1 + Part 2), arvolupaus, ROI ja tiekartta.
- 📘 **[02 — Part 1: Development System Report (FI)](docs/02-part1-agentic-development-system.md)** — Tekninen raportti: Kognitiivinen kehitysmoottori, agenttitaidot (`.agents/skills/`), muistiprotokolla ja OWASP Shift-Left.
- 📗 **[03 — Part 2: Agentic Architect Platform Report (FI)](docs/03-part2-agentic-architect-platform.md)** — Tekninen raportti: Visuaalinen 4-tasoinen kangas, 3 Data Gatea ja turvallinen levykirjoitus.
- 🛡️ **[Tietoturva-auditointiraportti](.agents/blueprint/SECURITY_AUDIT.md)** — OWASP Top 10 -vaatimustenmukaisuus (Arvosana A: 95/100), polkujen hiekkalaatikointi ja nolla kriittistä CVE-haavoittuvuutta.

---

> [!NOTE]
> **Deterministinen AI vs. "Vibe Coding"**: Toisin kuin rajoittamattomat LLM-generaattorit, jotka aiheuttavat arkkitehtuurin ajautumista ja tietoturva-aukkoja, Agentic Architect pakottaa läpi **3 laatuporttia (Data Gates)**, tyyppiturvallisen Zod-validoinnin, rivi riviltä etenevän Diff-esikatselun sekä hiekkalaatikoidun levykirjoituksen ennen kuin yksikään rivi koodia koskettaa levylle.

---

## 💡 Toimintaperiaate

Avaa työpöytä (Playground), syötä tuoteidea tai pudota vaatimusdokumentti (`.pdf`, `.txt`, `.md`), ja seuraa kuinka AI Co-Pilot rakentaa reaaliaikaisen 4-tasoisen arkkitehtuurikaavion. Klikkaa mitä tahansa solmua muokataksesi sen tietoja, ajaaksesi tekoälyauditoinnin tai edetäksesi vaiheittain tietokannasta valmiiseen käyttöliittymään ja `.zip`-pakettiin.

---

## ✨ Keskeiset ominaisuudet

### 🎨 Visuaalinen kangas & AI Co-Pilot
- **🧠 Tekoälypohjainen arkkitehtuurigenerointi**: Muuntaa tekstikuvauksen tai dokumentin (`.pdf`, `.txt`, `.md`, enintään 10 Mt) automaattisesti 4-tasoiseksi järjestelmäkaavioksi (Client → API Gateway → Services → Data).
- **💬 Reaaliaikainen Co-Pilot-chat**: Upotettu striimaava apuri (Vercel AI SDK + OpenRouter), jolla voit iteroida arkkitehtuuria luonnollisella kielellä — esim. *"Lisää Redis-välimuistikerros"* päivittää kaavion livenä.
- **🌉 Live Workspace Bridge (Ihminen ⟷ Agentti)**: Kaksisuuntainen tilatietoisuus työpöydän (kaavio & portit) ja Co-Pilotin välillä. Tekoäly näkee aktiivisen välilehden, koodin ja auditointipisteet sekä ehdottaa päivityksiä suoraan Data Gateihin.
- **🧭 Reaaliaikainen topologiatietoisuus**: Co-Pilot saa ajantasaisen lähde–kohde-yhteysgraafin (`[Source] --[edge]--> [Target]`), ja osittaiset solmumuokkaukset sulautuvat älykkäästi olemassa olevaan kaavioon.
- **🔍 Solmuinspektori & AI-auditointi**: Klikkaa solmua muokataksesi otsikkoa ja teknologiatageja tai ajaaksesi solmukohtaisen arkkitehtuuriauditoinnin.

### 🚪 3 Data Gatea & Turnkey-luovutus
- **📢 Selkeä vaiheistus**: Yksi päätoiminto per tila, selkeät vaihebännerit (`Vaihe 1/3`, `2/3`, `3/3`) ja dynaamiset tilamerkinnät (`⚡ Odottaa tallennusta` / `✓ Valmis`).
- **🗄️ Data Gate 1 — Prisma-skeemageneraattori**: Muuntaa visuaalisen arkkitehtuurin syntaktisesti päteväksi SQLite/Prisma-skeemaksi (`schema.prisma`) ja kirjoittaa sen kohdekansioon.
- **🔌 Data Gate 2 — API-koodigeneraattori**: Luo tuotantovalmiit Next.js Route Handlerit ja Server Actionit Zod-validoinnilla.
- **🖼️ Data Gate 3 — UI-komponenttigeneraattori**: Tuottaa React 19 + Tailwind CSS -komponentteja (KPI-kortit, haku, Master-Detail-modaali).
- **📦 Turnkey-projektin luovutus (.ZIP & paikallinen alustus)**: Paketoi itsenäisen, suoraan käynnistettävän Next.js 16 App Router -projektin (`.zip` tai paikallinen kansio) valmiilla SQLite `.env`-asetuksilla (`DATABASE_URL="file:./dev.db"`), TypeScript-sopimuksilla (`src/types/index.ts`) ja yhden komennon käynnistyksellä (`npm run setup`).

### 🛡️ Turvallisuus, Diff-tarkistus & Laatu
- **🛡️ Kaksivaiheinen Diff-esikatselu**: Ei sokeita ylikirjoituksia — jokainen levylle kirjoitus avaa rivi riviltä etenevän Diff-modaalin käyttäjän hyväksyttäväksi.
- **📦 Automaattiset varmuuskopiot (`.agentic-backup/`)**: Ennen olemassa olevan tiedoston päällekirjoitusta luodaan aikaleimattu varmuuskopio `.agentic-backup/`-kansioon.
- **🔒 Polkujen hiekkalaatikointi (Path Sandboxing)**: Palvelinpuolen polkuvalidointi, `resolveSafeAuditCachePath` ja `/api/chat`-syötteen tiukka Zod-validointi estävät polkujen läpäisyn (path traversal) valitun Homebase-kansion ulkopuolelle.
- **🔒 Laatutyökalut (Quality Suite)**: Yhden klikkauksen deterministinen OWASP-tietoturvatarkistus ja koodin optimointiauditointi pisteytysraportilla.
- **📁 Natiivi käyttöjärjestelmän kansioselain**: Valitse projektin kotikansio suoraan Explorerilla (Windows), Finderilla (macOS) tai Zenityllä (Linux).
- **📤 Monimuotoinen kaavion vienti & tallennus**: Vie kaavio PNG- (2×), SVG- tai Mermaid.js-muodossa (`.mmd` / `.md`), ja hallitse projekteja paikallisessa SQLite-tietokannassa.

---

## 🛠️ Teknologiakokoelma (Tech Stack)

| Osa-alue | Teknologia | Tarkoitus |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | SSR, reititys, Server Actions, API-reitit |
| **UI-kirjasto** | React 19 | Komponenttimalli, Concurrent Mode |
| **Tyylit** | Tailwind CSS v4 | Tumman teeman design-järjestelmä (`@theme inline` + OKLCH) |
| **Kaavio** | `@xyflow/react` v12 | Interaktiivinen visuaalinen arkkitehtuurikaavio |
| **AI / LLM** | Vercel AI SDK v7 + OpenRouter | Striimaava Co-Pilot-chat ja työkalukutsut |
| **Tietokanta ORM** | Prisma v7 + libSQL (SQLite) | Paikallinen projektien tallennus |
| **Validointi** | Zod v4 | Tyyppiturvallinen syötteiden validointi |
| **PDF-jäsennys** | `pdf-parse` v2 | Vaatimusdokumenttien luku `.pdf`-tiedostoista |
| **Testaus** | Vitest v5 + Testing Library | **83 yksikkö- ja tietoturvatestiä (19 suitea, 100 % läpi)** |
| **Kieli** | TypeScript (strict) | Täysi tyyppiturva front- ja backendissä |

---

## 📋 Esivaatimukset

Varmista, että koneellasi on asennettuna:

- **Node.js**: `v20.x` tai uudempi
- **npm**: `v10+`
- **OpenRouter API-avain** *(valinnainen)*: Tarvitaan live-tekoälyominaisuuksiin ([openrouter.ai](https://openrouter.ai/)). Ilman avainta sovellus toimii **Smart Fallback** -tilassa.

---

## 🚀 Pika-aloitus (Quick Start)

1. **Kloonaa repositorio:**
   ```bash
   git clone https://github.com/Samrude1/Agentic-Architect.git
   cd Agentic-Architect
   ```

2. **Asenna riippuvuudet:**
   ```bash
   npm install
   ```

3. **Määritä ympäristömuuttujat:**
   ```bash
   cp .env.example .env.local
   ```
   Tarkista arvot alla olevasta [Ympäristömuuttujat](#-ympäristömuuttujat)-taulukosta.

4. **Alusta tietokanta:**
   ```bash
   npx prisma migrate dev
   ```

5. **Käynnistä kehityspalvelin:**
   ```bash
   npm run dev
   ```
   Avaa selaimessa [http://localhost:3000](http://localhost:3000).

---

## 🔐 Ympäristömuuttujat

| Muuttuja | Pakollinen | Oletus | Kuvaus |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | ✅ Kyllä | `file:./dev.db` | SQLite-tietokantatiedoston polku Prisma libSQL -adapterilla |
| `OPENROUTER_API_KEY` | ⚪ Valinnainen | — | OpenRouter API-avain live-tekoälyyn ([openrouter.ai/keys](https://openrouter.ai/keys)). Ilman avainta sovellus toimii **Smart Fallback** -tilassa (valmiit mallikaaviot, ei live-LLM:ää). |

> **Tietoturvahuomio**: Älä koskaan vie `.env.local`-tiedostoa versionhallintaan. Se on oletuksena `.gitignore`-listalla.

---

## 📜 Käytettävissä olevat komennot

| Skripti | Komento | Kuvaus |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Käynnistää Next.js-kehityspalvelimen osoitteessa `localhost:3000` |
| `build` | `npm run build` | Rakentaa optimoidun tuotantoversion |
| `start` | `npm run start` | Käynnistää tuotantopalvelimen paikallisesti |
| `lint` | `npm run lint` | Ajaa ESLint-staattisen analyysin |
| `test` | `npm run test` | Ajaa Vitest-testisarjan (**83 testiä, 19 suitea, 100 % läpi**) |
| `test:watch` | `npm run test:watch` | Ajaa Vitestin interaktiivisessa watch-tilassa |

---

## 🏛️ Järjestelmäarkkitehtuuri

Sovellus noudattaa selkeää 4-tasoista arkkitehtuuria:

```
Käyttäjä / Arkkitehti
    │
    ├── File Parser Action (pdf-parse)      ← Vaatimusdokumenttien luku
    ├── React Flow Architecture Canvas      ← Visuaalinen kaavioeditori
    ├── Node Detail Inspector & Editor      ← Solmujen muokkaus & auditointi
    ├── Chat Sidebar (Vercel AI SDK)        ← Co-Pilot-striimaus (Ihminen ⟷ Agentti)
    │       └── /api/chat Route             ← Zod-validointi & modulaarinen moottori
    │               ├── OpenRouter LLM & Tool Calling
    │               ├── Fallback Handlers   (src/lib/chat/fallback-handlers.ts)
    │               └── Remediation Templates (src/lib/codegen/remediation-templates.ts)
    ├── Codegen Server Actions
    │       ├── AI Prisma Schema Generator  ← Data Gate 1
    │       ├── API Route Handler Generator ← Data Gate 2
    │       ├── UI Component Generator      ← Data Gate 3
    │       └── Local File System Writer
    └── Project Management Actions
            └── SQLite-tietokanta (Prisma ORM)
```

Lisätietoja: [.agents/blueprint/ARCHITECTURE.md](.agents/blueprint/ARCHITECTURE.md) sekä [Architectural Decision Records](docs/adr/).

---

## 🚨 Ylläpito ja vianmääritys

Käyttöönotto-ohjeet, palautusprosessit ja avainten kierrätys löytyvät tiedostosta [RUNBOOK.md](RUNBOOK.md).

---

## 🗺️ Tiekartta ja kypsyystaso

| Komponentti / Ominaisuus | Kypsyys | Tila ja huomiot |
| :--- | :---: | :--- |
| **Visuaalinen arkkitehtuurikangas** | 🟢 Vakaa | 4-tasoinen React Flow -asettelu, animoidut signaalit, mukautetut solmut |
| **AI Co-Pilot -striimaus** | 🟢 Vakaa | AI SDK 7 SSE-striimaus, pikakomennot, 3-vaiheinen edistymisnäkymä |
| **Live Workspace Bridge** | 🟢 Vakaa | Reaaliaikainen tilasilta (Ihminen ⟷ Agentti), vaihebännerit, topologiatietoisuus |
| **Diff-esikatselu & hiekkalaatikointi** | 🟢 Vakaa | LCS-diff-tarkistus, automaattinen `.agentic-backup/`, sallitut polut |
| **Data Gate 1: Prisma DB -skeema** | 🟢 Vakaa | Skeeman generointi, relaatiot & hiekkalaatikoitu levykirjoitus |
| **Data Gate 2: Next.js API-reitit** | 🟢 Vakaa | Tyyppiturvalliset Route Handlerit & Zod-validoinnin generointi |
| **Data Gate 3: React 19 UI-näkymät** | 🟢 Vakaa | Toiminnalliset hallintapaneelikomponentit Tailwind CSS:llä |
| **Laatu- ja testausvaljaat** | 🟢 Vakaa | 83/83 Vitest-testiä (19 suitea) läpi, OWASP Arvosana A (95/100) |
| **Automaattiset E2E-testit** | ⚪ Suunnitteilla | Täysi Playwright-pohjainen autonominen korjaussykli |

---

## 📄 Lisenssi

Tämä projekti on lisensoitu [MIT-lisenssillä](LICENSE).

---

*Rakennettu ❤️ yksinkehittäjän tuottavuustyökaluksi — säästämään arkkitehdeiltä tunteja toistuvaa suunnittelu- ja pohjatyötä.*
