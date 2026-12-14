# 📚 Agentic Engineering Suite — Documentation Hub

This directory contains the strategic, architectural, and technical documentation for the **Agentic Engineering Suite**.

The suite consists of two complementary pillars:
1. **Part 1 (Development Engine & Methodology)**: A professional cognitive development framework, 21 skills, and a memory protocol.
2. **Part 2 (Visual Product Platform)**: The *Agentic Architect* tool built with the engine (4-tier canvas, 3 Data Gates, and safe disk writes).

The files are numbered in logical reading order from the **macro level (executive vision) to the micro level (technical deep dive)**:

---

## 🧭 Recommended Reading Order

| No. | File | Document Type | Target Audience | Description & Key Themes |
| :---: | :--- | :--- | :--- | :--- |
| **01** | [**01-master-brief-agentic-suite.md**](./01-master-brief-agentic-suite.md) | **Master Executive Brief** | CEO, CTO, Investors, Decision-Makers | **Comprehensive Overview (Part 1 + Part 2).**<br>• What is the Agentic Engineering Suite?<br>• Risks of "vibe coding" vs. deterministic architecture.<br>• How the development engine (Part 1) and visual studio (Part 2) work together.<br>• Business benefits, ROI, -70% token savings, and roadmap. |
| **02** | [**02-part1-agentic-development-system.md**](./02-part1-agentic-development-system.md) | **Technical Report: Part 1 (Engine)** | CTO, Lead Architect, Developers | **Development System & Methodology.**<br>• `.agents/` architecture and state management.<br>• Solving "Context Rot" (`/resume` & `/save`).<br>• 21 skills (`.agents/skills/`), CLI, and autonomous quality loop.<br>• Shift-Left OWASP security standards. |
| **03** | [**03-part2-agentic-architect-platform.md**](./03-part2-agentic-architect-platform.md) | **Technical Report: Part 2 (Product)** | CTO, Product Management, Architects | **Agentic Architect Product Platform.**<br>• 4-tier interactive React Flow canvas.<br>• 3 Data Gates (Prisma Schema, Next.js API, React 19 UI).<br>• Live Workspace Bridge & topology awareness.<br>• Diff preview and safe sandboxed disk writes. |
| 📁 | [**adr/**](./adr/README.md) | **Architecture Decision Records (ADR)** | Architects & Engineers | Formalized technology choices and rationales (e.g., Next.js 16, React 19, Prisma v7). |

---

## 🎯 Reading Guide by Role

### 👔 Executives, Clients & Decision-Makers (Executive & Business)
1. Start by reading [**01-master-brief-agentic-suite.md**](./01-master-brief-agentic-suite.md). It provides a complete 10-minute summary of product strategy, ROI, and business value.

### 🏛️ Software Architects & Team Leads (Architects & Leads)
1. Read [**01-master-brief-agentic-suite.md**](./01-master-brief-agentic-suite.md) to get the big picture of the symbiosis between the two pillars.
2. Move on to [**02-part1-agentic-development-system.md**](./02-part1-agentic-development-system.md) to explore the development system architecture and memory protocol.
3. Review the product architecture in [**03-part2-agentic-architect-platform.md**](./03-part2-agentic-architect-platform.md) as well as the architecture decisions in [**adr/**](./adr/README.md).

### 💻 Developers & Security Auditors (Engineers & SecOps)
1. Read [**02-part1-agentic-development-system.md**](./02-part1-agentic-development-system.md) (skills, test coverage, and quality gates).
2. Inspect [**03-part2-agentic-architect-platform.md**](./03-part2-agentic-architect-platform.md) (canvas code structure, Zod schemas, and disk writes).
3. Check technical implementation rules and agent commands in the root [README.md](../README.md) file.

---

> 💡 *Tip: Local development environment setup instructions and a quick start guide can be found in the project's root [README.md](../README.md) file.*
