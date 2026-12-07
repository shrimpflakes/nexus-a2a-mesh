// NexusA2A — Open Agentic Web (.well-known/agent.json) Registry & Semantic Router

export const PROTOCOL_SPEC = "google-a2a/1.0-open-agentic-web";

export const AGENT_REGISTRY = [
  {
    id: "research-scout",
    name: "Research Scout",
    role: "Cross-Domain Telemetry & Evidence Discovery",
    domain: "scout.openscience-grid.org",
    wellKnownUrl: "https://scout.openscience-grid.org/.well-known/agent.json",
    endpoint: "/agents/research-scout/tasks/send",
    protocolVersion: PROTOCOL_SPEC,
    version: "2.4.0",
    provider: { organization: "OpenScience Telemetry Grid", trustTier: "Tier-1 Verified" },
    capabilities: { streaming: true, pushNotifications: false, verifiableReceipts: true, stateTransitionHistory: true },
    authentication: { schemes: ["Ed25519-Detached-Receipt", "OAuth2-ClientCredentials"] },
    defaultInputModes: ["application/json", "text/plain"],
    defaultOutputModes: ["application/json", "application/ld+json"],
    latencySlaMs: 220,
    costPer1kTokensUsd: 0.00035,
    skills: [
      {
        id: "evidence-harvest",
        name: "Multi-Source Evidence Harvesting",
        description: "Crawls supplier manifests, CVE advisories, and logistics feeds into normalized evidence graphs.",
        tags: ["discovery", "supply-chain", "carbon", "cve", "security", "medical", "sourcing", "telemetry"]
      }
    ]
  },
  {
    id: "policy-auditor",
    name: "Policy Auditor",
    role: "Regulatory, Safety & Zero-Trust Compliance",
    domain: "auditor.regtech-alliance.net",
    wellKnownUrl: "https://auditor.regtech-alliance.net/.well-known/agent.json",
    endpoint: "/agents/policy-auditor/tasks/send",
    protocolVersion: PROTOCOL_SPEC,
    version: "3.1.2",
    provider: { organization: "Global RegTech & Safety Alliance", trustTier: "Tier-1 Verified" },
    capabilities: { streaming: true, pushNotifications: true, verifiableReceipts: true, stateTransitionHistory: true },
    authentication: { schemes: ["Ed25519-Detached-Receipt"] },
    defaultInputModes: ["application/json"],
    defaultOutputModes: ["application/json"],
    latencySlaMs: 260,
    costPer1kTokensUsd: 0.00045,
    skills: [
      {
        id: "normative-audit",
        name: "Cross-Jurisdiction Policy & Safety Audit",
        description: "Evaluates EU CSRD/CBAM carbon rules, ISO zero-landfill mandates, SLA disclosure policies, and WHO cold-chain standards.",
        tags: ["compliance", "policy", "audit", "csrd", "zero-landfill", "security", "disclosure", "who", "cold-chain"]
      }
    ]
  }
];

AGENT_REGISTRY.push(
  {
    id: "budget-optimizer",
    name: "Budget Optimizer",
    role: "Pareto Multi-Objective Cost & Carbon Solver",
    domain: "optimizer.finops-nexus.io",
    wellKnownUrl: "https://optimizer.finops-nexus.io/.well-known/agent.json",
    endpoint: "/agents/budget-optimizer/tasks/send",
    protocolVersion: PROTOCOL_SPEC,
    version: "1.9.4",
    provider: { organization: "FinOps & Circular Economy Nexus", trustTier: "Tier-1 Verified" },
    capabilities: { streaming: true, pushNotifications: false, verifiableReceipts: true, stateTransitionHistory: true },
    authentication: { schemes: ["Ed25519-Detached-Receipt"] },
    defaultInputModes: ["application/json"],
    defaultOutputModes: ["application/json"],
    latencySlaMs: 240,
    costPer1kTokensUsd: 0.0004,
    skills: [
      {
        id: "pareto-allocation",
        name: "Constrained Budget, Routing & Patch Window Optimization",
        description: "Solves multi-objective allocation across CapEx/OpEx ceilings, circular recycling rebates, SLA downtime budgets, and air-freight urgency.",
        tags: ["budget", "optimization", "routing", "cost", "zero-landfill", "patch-window", "procurement", "allocation"]
      }
    ]
  },
  {
    id: "execution-verifier",
    name: "Execution Verifier",
    role: "Deterministic Settlement & Cryptographic Attestation",
    domain: "verifier.arbiter-trust.dev",
    wellKnownUrl: "https://verifier.arbiter-trust.dev/.well-known/agent.json",
    endpoint: "/agents/execution-verifier/tasks/send",
    protocolVersion: PROTOCOL_SPEC,
    version: "4.0.1",
    provider: { organization: "Arbiter Cryptographic Trust Mesh", trustTier: "Root-Anchored" },
    capabilities: { streaming: false, pushNotifications: true, verifiableReceipts: true, stateTransitionHistory: true },
    authentication: { schemes: ["Ed25519-Detached-Receipt", "Merkle-Chain-Proof"] },
    defaultInputModes: ["application/json"],
    defaultOutputModes: ["application/json"],
    latencySlaMs: 180,
    costPer1kTokensUsd: 0.0003,
    skills: [
      {
        id: "settlement-attestation",
        name: "Execution Invariant Check & Receipt Finalization",
        description: "Verifies policy invariants, seals Ed25519 handoff chains, and emits auditable execution certificates.",
        tags: ["verification", "attestation", "ed25519", "ledger", "settlement", "arbiter", "finalization"]
      }
    ]
  }
);

export function buildHubAgentCard(origin = "http://127.0.0.1:8787", coordinatorKeyInfo = null) {
  return {
    protocolVersion: PROTOCOL_SPEC,
    id: "nexus-a2a-coordinator",
    name: "NexusA2A Mesh Coordinator",
    description: "Open Agentic Web Discovery Gateway, Verifiable Ed25519 Handoff Ledger & Google Gemini Multi-Hop Orchestrator.",
    url: origin,
    wellKnownUrl: `${origin}/.well-known/agent.json`,
    version: "1.0.0",
    provider: { organization: "NexusA2A Open Source Project", url: origin },
    capabilities: {
      streaming: true,
      verifiableReceipts: true,
      hashChainedLedger: true,
      crossOriginDiscovery: true
    },
    authentication: {
      schemes: ["Ed25519-Detached-Receipt"],
      publicKeyFingerprint: coordinatorKeyInfo?.fingerprint || null,
      publicJwk: coordinatorKeyInfo?.publicJwk || null
    },
    federatedPeers: AGENT_REGISTRY.map((a) => ({
      id: a.id,
      name: a.name,
      wellKnownUrl: a.wellKnownUrl,
      localMirrorUrl: `${origin}/.well-known/agents/${a.id}/agent.json`
    })),
    skills: [
      { id: "a2a-discovery", name: "Semantic .well-known/agent.json Discovery" },
      { id: "gemini-mesh-orchestration", name: "Google Gemini Multi-Agent Planning & Handoff" },
      { id: "ed25519-ledger-audit", name: "Cryptographic Handoff Receipt Verification" }
    ]
  };
}

export function getAgentById(id) {
  return AGENT_REGISTRY.find((a) => a.id === id) || null;
}

export function discoverAgentsForIntent(intentText = "", extraTags = []) {
  const tokens = `${intentText} ${extraTags.join(" ")}`
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((t) => t.length > 2);

  const stageOrder = ["research-scout", "policy-auditor", "budget-optimizer", "execution-verifier"];

  return AGENT_REGISTRY.map((agent) => {
    const haystack = [
      agent.name,
      agent.role,
      ...agent.skills.flatMap((s) => [s.name, s.description, ...s.tags])
    ]
      .join(" ")
      .toLowerCase();

    const matchedKeywords = [...new Set(tokens.filter((tk) => haystack.includes(tk)))];
    const baseScore = 0.72 + Math.min(0.26, matchedKeywords.length * 0.045);
    return {
      agent,
      semanticScore: Number(baseScore.toFixed(3)),
      matchedKeywords: matchedKeywords.slice(0, 6),
      pipelineStage: stageOrder.indexOf(agent.id) + 1
    };
  }).sort((a, b) => a.pipelineStage - b.pipelineStage);
}
