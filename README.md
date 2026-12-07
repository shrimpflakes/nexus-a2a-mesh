# NexusA2A — Open Agentic Web Discovery, Verifiable Handoff & Gemini Mesh

> **Flagship Open-Source Reference Stack for the Open Agentic Web & Cryptographic Multi-Agent Settlement**  
> Zero external runtime dependencies · Native `node:crypto` Ed25519 Receipts · `.well-known/agent.json` Discovery · Dual-Mode Google Gemini 2.5/3 Live & Deterministic Mesh

![NexusA2A Mesh Dashboard](./screenshots/01-mesh-dashboard.png)

## Why NexusA2A?

As autonomous agents move across organizational boundaries, today's agent frameworks break down on three critical fronts:
1. **Closed Silos instead of Open Web Discovery**: Agents cannot dynamically discover cross-domain peer capabilities, SLA latency ceilings, or public signing keys via standard HTTP conventions.
2. **Unverifiable Multi-Hop Delegation**: When Agent A delegates a subtask to Agent B and Agent C, downstream systems have zero cryptographic proof that intermediate policy checks were genuinely executed or left untampered.
3. **Brittle Demo Portability**: Judges and developers often face broken dependency trees or mandatory API paywalls before evaluating multi-agent orchestration.

**NexusA2A** solves all three in a clean, auditable Node.js 22+ ESM architecture:
- **Open Agentic Web Discovery (`/.well-known/agent.json`)**: Implements federated Agent Cards with capability tags, I/O MIME negotiation, Ed25519 public JWKs, and a semantic intent router across four cross-domain specialist nodes (`Research Scout`, `Policy Auditor`, `Budget Optimizer`, `Execution Verifier`).
- **Verifiable Handoff Ledger (`Ed25519` + `SHA-256` Hash Chain)**: Every cross-agent handoff is canonicalized (RFC-8785 style deterministic key ordering), linked to `prevHash`, and signed with `node:crypto` Ed25519 keys. Any mid-flight mutation triggers immediate cryptographic interception.
- **Google Gemini Multi-Hop Orchestrator**: Seamlessly invokes the **Google Gemini REST API** (`gemini-2.5-flash` / `gemini-3` compatible via `GEMINI_API_KEY`) for live structured multi-hop planning, while automatically falling back to a **Deterministic High-Fidelity Simulation Engine** when run offline without keys.

---

## System Architecture

```mermaid
flowchart LR
    User["Mission Intent / Operator"] --> Hub["NexusA2A Coordinator\n/.well-known/agent.json"]
    Hub -->|Semantic Discovery| Reg["Federated Agent Registry\n4 Cross-Domain Nodes"]
    Hub -->|Live REST or Deterministic| Gemini["Google Gemini 2.5/3\nMulti-Hop Planner"]
    Gemini --> A1["1. Research Scout\nopenscience-grid.org"]
    A1 -->|Ed25519 Signed Receipt #1| A2["2. Policy Auditor\nregtech-alliance.net"]
    A2 -->|Ed25519 Signed Receipt #2| A3["3. Budget Optimizer\nfinops-nexus.io"]
    A3 -->|Ed25519 Signed Receipt #3| A4["4. Execution Verifier\narbiter-trust.dev"]
    A4 -->|Sealed Merkle Chain Tip| Ledger["Verifiable Handoff Ledger\n& Tamper Interceptor"]
```

## Cryptographic Tamper Interception & Agent Card Inspector

![Verifiable Handoff Ledger & Tamper Interception](./screenshots/02-verifiable-ledger.png)

---

## Quick Start (Zero External Dependencies)

Requires **Node.js >= 20** (tested on Node.js 22/24). No `npm install` needed!

```bash
# 1. Run the automated test suite (Discovery, Gemini Mesh, Ed25519 Signatures & Tamper Rejection)
node --test tests/nexus.test.mjs

# 2. Launch the server & interactive workbench (Deterministic Mode out-of-the-box)
node src/server.mjs
# Or on Windows, double-click: start_demo.cmd

# 3. (Optional) Enable Live Google Gemini 2.5/3 API Reasoning
# PowerShell:
$env:GEMINI_API_KEY="your-google-ai-studio-key"
node src/server.mjs
```

Open **`http://127.0.0.1:8787`** in your browser.
- **Submission Portal Helper (Chinese)**: `http://127.0.0.1:8787/submit_portal.html` (or open `submit_portal.html` directly).

---

## HTTP & Protocol Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/.well-known/agent.json` | Coordinator Hub A2A Agent Card with Ed25519 public JWK & peer directory |
| `GET` | `/.well-known/agents/:id/agent.json` | Individual peer Agent Card (`research-scout`, `policy-auditor`, `budget-optimizer`, `execution-verifier`) |
| `GET` | `/api/agents?intent=...` | Full registry, preset scenarios, public keys & optional semantic discovery ranking |
| `POST` | `/api/mesh/run` | Execute 4-hop orchestration (`{ scenarioId, customIntent }`) & sign Ed25519 receipts |
| `POST` | `/api/ledger/verify` | Independently verify receipt hash chain (`{ receipts, tamper?: true }`) |

---

## Project Layout

```text
google-agentic-web-nexus/
├── src/
│   ├── agent-cards.mjs       # .well-known/agent.json registry & semantic capability router
│   ├── crypto-receipts.mjs   # node:crypto Ed25519 keyring, canonical JSON & hash-chained ledger
│   ├── gemini-mesh.mjs       # Dual-mode Google Gemini REST planner & deterministic simulation mesh
│   └── server.mjs            # Zero-dependency Node HTTP server & REST protocol gateway
├── web/
│   ├── index.html            # Dark research-grade multi-agent workbench UI
│   ├── styles.css            # Responsive glassmorphic layout & ledger audit split-view
│   └── app.js                # Live SVG packet animation, trace viewer & tamper lab
├── tests/
│   └── nexus.test.mjs        # 100% passing node:test suite (discovery, mesh, Ed25519 & HTTP E2E)
├── screenshots/
│   ├── 01-mesh-dashboard.png     # Live 4-hop topology & verified ledger screenshot
│   └── 02-verifiable-ledger.png  # Ed25519 tamper interception & .well-known/agent.json inspector
├── DEVPOST_SUBMISSION.md     # Ready-to-submit Devpost writeup for both hackathons
├── submit_portal.html        # One-click copy & dual-contest submission portal (Chinese UI)
└── start_demo.cmd            # One-click Windows launcher
```

## License
MIT License — Open Source for the Agentic Web Ecosystem.
