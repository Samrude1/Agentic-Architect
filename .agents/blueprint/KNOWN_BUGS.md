# Known & Resolved Bugs (KNOWN_BUGS.md)

This file logs detected, investigated, and resolved bugs as part of the `/debug` (`app-debug`) diagnostic workflow.

---

## 🟢 Resolved Issues

| Date | Component | Symptom | Root Cause | Resolution |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-09 | Chat Co-Pilot, Canvas Topology & Route Isolation | Uudessa tallentamattomassa Todo-projektissa käsky `"vaihda mongodb lokaaliin tietokantaan"` tai autentikoinnin poisto palautti välittömästi kovakoodatun PulseDesk-vastauksen (Solmu 6/7/8, PostgreSQL, Redis, Webhooks), eikä kankaan solmuja voinut poistaa tai vaihtaa puhtaasti. | 1. `/api/chat/route.ts` sisälsi `isArchitectureQuery`-oikotien (`tietokanta`, `database`, `node`, `solmu`), joka kaappasi pyynnöt ennen OpenRouter-kielimallia. 2. `handleArchitectureTopologyDebrief` ja LLM-system-prompt sisälsivät kovakoodatun PulseDesk-mallivastauksen. 3. `mergeArchitectureNodes` piti jokaista pienempää solmulistaa osittaisena päivityksenä ja palautti poistetut solmut. 4. `<PlaygroundWorkspace>` puuttui projektikohtainen `key`. | 1. Poistettu `isArchitectureQuery`-oikotie `/api/chat/route.ts`:stä, lisätty `mode: "replace" \| "merge"` ja päivitetty system prompt projektikohtaiseksi. 2. Uudistettu `handleArchitectureTopologyDebrief` dynaamiseksi ja projektiriippumattomaksi offline-muokkaukseksi (`poista` / `vaihda` SQLite / LocalStorage). 3. Lisätty `replace`-tila `mergeArchitectureNodes`:iin ja `pruneDanglingEdges` `canvas-topology.ts`:ään sekä `key` `<PlaygroundWorkspace>`:lle. 4. Lisätty 4 regressiotestiä (`tests/unit/chat-isolation.test.ts`). |
| 2026-10-12 | Chat Co-Pilot & Security Remediation | Co-Pilot vastasi alle sekunnissa hallusinoiden, kankaalle ei tullut Auth Serviceä eikä Gate 1/2 koodi päivittynyt. | 1. API:ssa oli pikavastausoikotie, joka palautti kovakoodattua tekstiä kutsumatta tekoälyä. 2. Työkalut oli määritelty vanhalla `parameters`-kentällä `inputSchema`:n sijaan. 3. `chat-sidebar.tsx` etsi `part.toolName`, joka on AI SDK 7 staattisissa osissa `undefined` (tyyppi on `tool-${name}`). 4. Käsintehty SSE rikkoi protokollan. | 1. Siirrytty käyttämään aitoa OpenRouter GPT-4o-mini kutsua `apply_security_remediation`-työkalulla ja AI SDK 7 `toUIMessageStreamResponse()` -virralla. 2. `chat-sidebar.tsx` parsii nyt työkalut universaalisti `isToolUIPart` ja `getToolName` -funktioilla. 3. Kankaalle viedään Auth Service + PostgreSQL ja Gate 1/Gate 2 saavat suojatun koodin ja ilmoitusbannerin. Kaikki 52 yksikkötestiä läpäisty. |

---

## 🔴 Open Bugs

*Ei avoimia kriittisiä bugeja.*

---

## 🟡 Open Architecture Debt / Improvements for Next Session

1. **Automaattinen kontekstisilta Chat Co-Pilotin ja Data Gatejen välille**:
   - *Ongelma*: Kun käyttäjä painaa "🚀 Anna agentille korjattavaksi", chat sopii suunnitelmasta, mutta käyttäjän pitää vielä erikseen klikkailla Gate 1 ja Gate 2 generointeja, ellei agentilla ole suoraa työkalua päivittää Gate-koodia.
   - *Suositeltu parannus*: Lisätään Co-Pilotille työkalu `update_gate_code` tai syötetään `latestAuditReport` automaattisesti Gate 1:n ja Gate 2:n `generate`-kutsujen kontekstiin.

