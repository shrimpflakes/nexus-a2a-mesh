# Devpost Submission Package — NexusA2A

Applicable Flagship Hackathons:
1. **Open Agentic Web Challenge** ($10,000 Prize Pool · Deadline: 2027-01-11)
2. **Arbiter Hacks V1** ($7,800 Prize Pool · Deadline: 2026-12-20)

---

## Project Title
**NexusA2A — Open Agentic Web Discovery, Verifiable Handoff & Gemini Mesh**

## Elevator Pitch / Tagline (<= 200 chars)
Open `.well-known/agent.json` discovery, Google Gemini multi-hop orchestration, and Ed25519 hash-chained handoff receipts—bringing cryptographic trust and zero-config portability to the Agentic Web.

## Built With (Tags)
`google-gemini` · `a2a-protocol` · `agentic-web` · `ed25519` · `cryptography` · `node.js` · `javascript` · `svg` · `zero-trust` · `verifiable-compute`

---

## Full Project Story (Copy & Paste into Devpost Description)

### Inspiration
The next era of the web is **Agent-to-Agent (A2A)** collaboration across independent organizations—where a manufacturer's logistics agent negotiates with an external regulatory auditor, a FinOps solver, and a settlement arbiter. Yet two roadblocks prevent real enterprise adoption:
1. **Discovery Fragmentation**: Agents lack a standardized, DNS/HTTP-native way (`.well-known/agent.json`) to publish machine-readable skills, SLA metrics, and cryptographic identities.
2. **The Delegation Trust Gap**: In multi-hop agent chains, a compromised intermediate broker can silently alter an audit decision or payment routing instruction without downstream detection.

We built **NexusA2A** to unite **Open Agentic Web discovery**, **Google Gemini multi-hop reasoning**, and **Arbiter-grade Ed25519 verifiable handoff receipts** in a zero-bloat reference implementation.

### What it does
- **Federated `.well-known/agent.json` Discovery & Semantic Routing**: Hosts both a Coordinator Hub Agent Card (`/.well-known/agent.json`) and four cross-domain specialist Agent Cards (`Research Scout`, `Policy Auditor`, `Budget Optimizer`, `Execution Verifier`), matching user intents to agent capabilities and SLAs.
- **Dual-Mode Google Gemini Multi-Agent Mesh**: Connects directly to Google Gemini (`gemini-2.5-flash` / `gemini-3` REST API) when `GEMINI_API_KEY` is provided, and seamlessly falls back to a deterministic multi-agent synthesis engine so anyone can evaluate full scenarios in 1 second with zero API setup.
- **Verifiable Handoff Ledger & Live Tamper Attack Lab**: Signs every state transition using `node:crypto` **Ed25519** over canonicalized JSON envelopes chained via SHA-256 (`prevHash -> receiptHash`). Operators can click **"Simulate Tamper Attack"** in the workbench to inject a forged settlement payload at Hop #2 and watch the verifier immediately block execution with exact cryptographic fault codes.
- **3 Real-World Cross-Domain Scenarios**:
  1. *Multinational Supply-Chain Carbon (EU CBAM) & Zero-Landfill Dispatch*
  2. *Open-Source Zero-Day CVE Coordinated Multi-Agent Defense*
  3. *Cross-Border Cold-Chain Emergency Medical Procurement (WHO GSDP)*

### How we built it
- **Protocol & Backend (`src/agent-cards.mjs`, `src/server.mjs`)**: Built cleanly on native Node.js ESM (`node:http`, `node:crypto`, `node:test`) with zero bloated third-party runtime packages—guaranteeing instant startup and supply-chain safety.
- **Cryptographic Receipt Engine (`src/crypto-receipts.mjs`)**: Implemented deterministic JSON canonicalization, SHA-256 payload & envelope hashing, and native **Ed25519** keypair generation/verification exported as standard JWKs inside each agent's `.well-known/agent.json` card.
- **Google Gemini Orchestration (`src/gemini-mesh.mjs`)**: Uses structured JSON-schema prompting against the Google Gemini REST API (`gemini-2.5-flash`) to synthesize domain-specific multi-hop reasoning, paired with an offline deterministic planner that preserves identical cryptographic invariants.
- **Interactive Visualization Workbench (`web/`)**: Crafted a dark scientific mission-control dashboard featuring real-time SVG Bezier packet animations, per-hop latency/cost telemetry, `.well-known/agent.json` live inspection, and one-click cryptographic tamper simulation.

### Challenges we ran into
- **Canonical Serialization for Cross-Agent Signatures**: Standard `JSON.stringify` key ordering is non-deterministic across runtimes, which breaks detached Ed25519 signatures. We implemented recursive lexicographical key canonicalization before computing `receiptHash` and signing.
- **Balancing Live LLM Flexibility with Deterministic Verification**: Free-form LLM outputs can omit fields needed by downstream verifiers. Enforcing `responseMimeType: "application/json"` with strict hop validation and deterministic fallback ensured 100% uptime and reproducible tests.

### Accomplishments that we're proud of
- **Zero-Dependency, 100% Verifiable Stack**: Runs out-of-the-box in `<250ms` with `node src/server.mjs` and passes comprehensive unit + E2E protocol tests via `node --test`.
- **Dual Alignment (Discovery + Settlement)**: Bridges the gap between *finding* agents on the open web (`Open Agentic Web Challenge`) and *proving* their delegated decisions (`Arbiter Hacks V1`).

### What we learned
Cryptographic accountability does not require heavy blockchain consensus overhead—lightweight HTTP `.well-known` key discovery combined with Ed25519 hash-chained receipts provides sub-millisecond verification suitable for high-frequency agent meshes.

### What's next for NexusA2A
- Mutual TLS + DNSSEC `_agent._tcp` TXT record binding for domain-anchored `.well-known/agent.json` verification.
- Streaming Server-Sent Events (SSE) token-by-token handoff visualization across remote cloud-hosted A2A endpoints.
- Pluggable policy-as-code (OPA/Rego) invariants inside the `Execution Verifier` node.
