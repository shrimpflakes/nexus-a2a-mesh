// NexusA2A — Google Gemini Multi-Hop Orchestrator & Deterministic Simulation Engine
import crypto from "node:crypto";
import { discoverAgentsForIntent } from "./agent-cards.mjs";
import { verifyReceiptChain } from "./crypto-receipts.mjs";

export const SCENARIOS = [
  {
    id: "supply-chain-zero-landfill",
    title: "Multinational Supply-Chain Carbon & Zero-Landfill Dispatch",
    titleZh: "跨国供应链碳排合规核查与废弃物零填埋调度",
    badge: "ESG · EU CSRD & Circular Economy",
    intent:
      "Audit Q4 Tier-1/Tier-2 battery enclosure suppliers across Hamburg, Shenzhen, and Monterrey for EU CBAM Scope-3 emissions and re-route 48 tons of aluminum slag to ISO-14040 certified zero-landfill closed-loop smelters within a $95,000 logistics cap.",
    tags: ["supply-chain", "carbon", "csrd", "zero-landfill", "budget", "verification"],
    hops: [
      {
        agentId: "research-scout",
        thought: "Queried 14 supplier IoT weighbridges & customs manifests; flagged 48.2t alloy dross lot #MX-409 risking landfill disposal and 1.84 tCO2e/t Scope-3 variance.",
        decision: "Publish normalized Scope-3 & waste stream graph (14 facilities, 3 anomaly alerts) to Policy Auditor.",
        confidence: 0.96,
        latencyMs: 184,
        tokens: 640
      },
      {
        agentId: "policy-auditor",
        thought: "Cross-checked EU CBAM Art. 7 & ISO 14001 Zero-Waste-to-Landfill clauses; blocked uncertified broker #B-19 and whitelisted 2 closed-loop secondary smelters.",
        decision: "Approve conditional compliance corridor requiring >=99.2% material recovery certificate.",
        confidence: 0.98,
        latencyMs: 212,
        tokens: 710
      },
      {
        agentId: "budget-optimizer",
        thought: "Solved Pareto frontier across rail+marine intermodal freight ($78,400 gross) minus $19,600 recycled alloy rebate = $58,800 net cost (-38.1% under ceiling).",
        decision: "Lock intermodal split allocation (65% rail-ferry, 35% electric drayage) saving 61.4 tCO2e.",
        confidence: 0.95,
        latencyMs: 196,
        tokens: 590
      },
      {
        agentId: "execution-verifier",
        thought: "Verified mass-balance invariant (48.2t in == 48.2t recovery contracted), budget <= $95k, and 3 upstream Ed25519 handoff signatures.",
        decision: "SEALED: Emit Arbiter Zero-Landfill & CBAM Attestation Certificate #ARB-ZL-8841.",
        confidence: 0.99,
        latencyMs: 142,
        tokens: 480
      }
    ]
  },
  {
    id: "oss-cve-defense",
    title: "Open-Source Zero-Day CVE Coordinated Multi-Agent Defense",
    titleZh: "开源安全漏洞披露多智能体联防",
    badge: "Cybersecurity · Coordinated Disclosure",
    intent:
      "Coordinate emergency triage, embargo policy compliance, canary rollout budgeting, and reproducible build attestation for critical RCE vulnerability CVE-2026-49102 across 38 cloud microservices.",
    tags: ["cve", "security", "disclosure", "policy", "patch-window", "attestation"],
    hops: [
      {
        agentId: "research-scout",
        thought: "Mapped SBOM dependency trees across 38 services; isolated 11 internet-facing ingress pods running vulnerable parser v2.8.1.",
        decision: "Forward SBOM blast-radius vector & minimal PoC sanitizer diff to Policy Auditor.",
        confidence: 0.97,
        latencyMs: 168,
        tokens: 615
      },
      {
        agentId: "policy-auditor",
        thought: "Validated ISO/IEC 29147 coordinated vulnerability disclosure embargo & SOC2 change-control gates; forbade public leak of exploit primitives prior to patch.",
        decision: "Grant Emergency Change Authorization #ECA-902 with redacted advisory template.",
        confidence: 0.98,
        latencyMs: 195,
        tokens: 660
      },
      {
        agentId: "budget-optimizer",
        thought: "Scheduled blue/green canary rollout across 3 regions consuming only 4.2% error-budget burn and $1,180 ephemeral burst compute.",
        decision: "Commit 3-wave progressive canary schedule (5% -> 25% -> 100% in 22 minutes).",
        confidence: 0.94,
        latencyMs: 179,
        tokens: 540
      },
      {
        agentId: "execution-verifier",
        thought: "Verified SLSA Level-3 provenance digest sha256:9f84c...e21b and zero regression across 1,420 synthetic security probes.",
        decision: "SEALED: Authorize production cutover & sign coordinated CVE remediation receipt.",
        confidence: 0.99,
        latencyMs: 135,
        tokens: 455
      }
    ]
  }
];

SCENARIOS.push({
  id: "emergency-medical-sourcing",
  title: "Cross-Border Cold-Chain Emergency Medical Procurement",
  titleZh: "应急医疗物资跨域采购寻源",
  badge: "Humanitarian · WHO Cold-Chain",
  intent:
    "Source 25,000 WHO-prequalified cholera rapid diagnostic kits and 2-8C phase-change cold boxes within 36 hours under a $140,000 emergency relief grant.",
  tags: ["medical", "sourcing", "who", "cold-chain", "procurement", "settlement"],
  hops: [
    {
      agentId: "research-scout",
      thought: "Queried 9 regional GMP depots (Geneva, Nairobi, Dubai, Incheon); confirmed 16,000 kits in Dubai Humanitarian Hub + 9,000 in Nairobi with active 72h PCM cold packs.",
      decision: "Emit verified dual-depot inventory & batch expiry telemetry to Policy Auditor.",
      confidence: 0.96,
      latencyMs: 176,
      tokens: 605
    },
    {
      agentId: "policy-auditor",
      thought: "Checked WHO Prequalification PQ-Dx-0441, GSDP 2-8C thermal logger calibration, and green-lane humanitarian customs pre-clearance.",
      decision: "Approve dual-origin dispatch under Humanitarian Green Corridor Protocol #HGC-311.",
      confidence: 0.99,
      latencyMs: 204,
      tokens: 685
    },
    {
      agentId: "budget-optimizer",
      thought: "Optimized air-charter belly cargo consolidation: $118,500 total landed cost (15.4% below grant cap) with 27.5h median arrival.",
      decision: "Allocate $74,200 DXB-airlift + $44,300 NBO-airlift with 8% contingency reserve.",
      confidence: 0.95,
      latencyMs: 188,
      tokens: 575
    },
    {
      agentId: "execution-verifier",
      thought: "Confirmed cold-chain telemetry escrow, lot serial uniqueness, and full Ed25519 signature chain from Coordinator through Optimizer.",
      decision: "SEALED: Release escrow tranche #1 & issue Verifiable Humanitarian Dispatch Receipt.",
      confidence: 0.99,
      latencyMs: 138,
      tokens: 465
    }
  ]
});

async function callGeminiLivePlanner({ apiKey, model, intent, discovered }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const agentList = discovered.map((d) => `${d.agent.id} (${d.agent.role})`).join(", ");
  const prompt = [
    "You are the NexusA2A Google Gemini Mesh Coordinator.",
    `User Mission Intent: ${intent}`,
    `Available A2A Federated Agents in execution order: ${agentList}.`,
    "Return ONLY valid JSON with shape: {\"hops\":[{\"agentId\":\"research-scout\",\"thought\":\"...\",\"decision\":\"...\",\"confidence\":0.96}, ...]} covering all 4 agents in order."
  ].join("\n");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
    })
  });

  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const parsed = JSON.parse(rawText);
  if (!Array.isArray(parsed.hops) || parsed.hops.length < 4) {
    throw new Error("Incomplete hops from Gemini response");
  }
  return parsed.hops.slice(0, 4);
}

export async function executeMeshRun({ scenarioId, customIntent, ledger, apiKey = process.env.GEMINI_API_KEY, model = "gemini-2.5-flash" }) {
  const preset = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
  const activeIntent = (customIntent && customIntent.trim()) || preset.intent;
  const activeTitle = customIntent && customIntent.trim() ? "Custom Cross-Domain A2A Mission" : preset.title;

  const discovered = discoverAgentsForIntent(activeIntent, preset.tags);
  const runId = `run-${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}`;
  ledger.createRunSession(runId, activeTitle);

  let engineMode = "deterministic-simulation-mesh";
  let plannedHops = preset.hops;

  if (customIntent && customIntent.trim() && !apiKey) {
    plannedHops = discovered.map((d, idx) => ({
      agentId: d.agent.id,
      thought: `[Deterministic Synthesis] Evaluated mission "${activeIntent.slice(0, 78)}..." via ${d.agent.name} (${d.agent.domain}), semantic match=${d.semanticScore}.`,
      decision: idx < 3 ? `Validated stage-${idx + 1} constraints and signed A2A state handoff.` : "SEALED: All cross-domain invariants & Ed25519 handoff signatures verified.",
      confidence: Number((0.94 + idx * 0.015).toFixed(2)),
      latencyMs: 165 + idx * 18,
      tokens: 520 + idx * 45
    }));
  }

  if (apiKey) {
    try {
      const t0 = Date.now();
      const liveHops = await callGeminiLivePlanner({ apiKey, model, intent: activeIntent, discovered });
      const perHopMs = Math.max(120, Math.round((Date.now() - t0) / 4));
      plannedHops = liveHops.map((h, i) => ({
        agentId: discovered[i].agent.id,
        thought: String(h.thought || ""),
        decision: String(h.decision || ""),
        confidence: Number(h.confidence || 0.95),
        latencyMs: perHopMs,
        tokens: 600
      }));
      engineMode = `google-gemini-live (${model})`;
    } catch (err) {
      engineMode = `deterministic-fallback (${err.message})`;
    }
  }

  const trace = [];
  let prevActor = "nexus-a2a-coordinator";
  let totalLatencyMs = 0;
  let totalTokens = 0;
  let totalCostUsd = 0;

  for (let i = 0; i < plannedHops.length; i++) {
    const hop = plannedHops[i];
    const matchInfo = discovered.find((d) => d.agent.id === hop.agentId) || discovered[i];
    const agent = matchInfo.agent;
    const hopCostUsd = Number(((hop.tokens / 1000) * agent.costPer1kTokensUsd).toFixed(6));
    totalLatencyMs += hop.latencyMs;
    totalTokens += hop.tokens;
    totalCostUsd += hopCostUsd;

    const receipt = ledger.appendHandoff({
      runId,
      hopIndex: i + 1,
      fromAgentId: prevActor,
      toAgentId: agent.id,
      intent: activeIntent.slice(0, 140),
      payloadSummary: {
        stage: i + 1,
        agentName: agent.name,
        agentDomain: agent.domain,
        thought: hop.thought,
        decision: hop.decision
      },
      confidence: hop.confidence,
      metrics: { latencyMs: hop.latencyMs, tokens: hop.tokens, costUsd: hopCostUsd }
    });

    trace.push({
      hopIndex: i + 1,
      fromAgentId: prevActor,
      agentId: agent.id,
      agentName: agent.name,
      agentRole: agent.role,
      agentDomain: agent.domain,
      wellKnownUrl: agent.wellKnownUrl,
      semanticScore: matchInfo.semanticScore,
      matchedKeywords: matchInfo.matchedKeywords,
      thought: hop.thought,
      decision: hop.decision,
      confidence: hop.confidence,
      latencyMs: hop.latencyMs,
      tokens: hop.tokens,
      costUsd: hopCostUsd,
      receipt
    });

    prevActor = agent.id;
  }

  const receipts = ledger.getRun(runId).receipts;
  const verification = verifyReceiptChain(receipts);

  return {
    runId,
    scenarioId: preset.id,
    title: activeTitle,
    titleZh: preset.titleZh,
    intent: activeIntent,
    engineMode,
    geminiModelTarget: model,
    summaryMetrics: {
      totalHops: trace.length,
      totalLatencyMs,
      totalTokens,
      totalCostUsd: Number(totalCostUsd.toFixed(5)),
      averageConfidence: Number((trace.reduce((s, x) => s + x.confidence, 0) / trace.length).toFixed(3))
    },
    discoveredAgents: discovered,
    trace,
    receipts,
    verification
  };
}
