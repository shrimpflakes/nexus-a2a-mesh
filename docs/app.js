// NexusA2A — Interactive Workbench: Topology SVG, Gemini Trace & Ed25519 Verifier
const state = {
  hubCard: null,
  agents: [],
  scenarios: [],
  selectedScenarioId: "supply-chain-zero-landfill",
  selectedCardId: "hub",
  currentRun: null,
  tamperReport: null,
  stateVersion: 1,
  committedHandoffs: [],
  ready: false
};

const el = (id) => document.getElementById(id);

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderScenarios() {
  const wrap = el("scenarioList");
  wrap.innerHTML = state.scenarios
    .map(
      (s) => `
      <div class="scenario-card ${s.id === state.selectedScenarioId ? "active" : ""}" data-id="${s.id}">
        <span class="sc-badge">${escapeHtml(s.badge)}</span>
        <div class="sc-title">${escapeHtml(s.title)}</div>
        <div class="sc-zh">${escapeHtml(s.titleZh)}</div>
      </div>`
    )
    .join("");

  wrap.querySelectorAll(".scenario-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedScenarioId = card.dataset.id;
      el("customIntent").value = "";
      renderScenarios();
      runMeshScenario();
    });
  });
}

function renderTopologySvg(run, tamperReport = null) {
  const svg = el("meshSvg");
  if (!run) return;
  const tamperedHop = tamperReport ? 2 : -1;

  const coord = { x: 310, y: 42, label: "NexusA2A Coordinator", sub: ".well-known/agent.json Hub" };
  const nodes = [
    { id: "research-scout", x: 85, y: 182, short: "Research Scout", domain: "openscience-grid.org" },
    { id: "policy-auditor", x: 235, y: 182, short: "Policy Auditor", domain: "regtech-alliance.net" },
    { id: "budget-optimizer", x: 385, y: 182, short: "Budget Optimizer", domain: "finops-nexus.io" },
    { id: "execution-verifier", x: 535, y: 182, short: "Execution Verifier", domain: "arbiter-trust.dev" }
  ];

  const discoveryLines = nodes
    .map(
      (n) => `<line x1="${coord.x}" y1="${coord.y + 18}" x2="${n.x}" y2="${n.y - 26}"
        stroke="rgba(129,140,248,0.32)" stroke-width="1.3" stroke-dasharray="4 4" />`
    )
    .join("");

  const handoffPaths = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const hopNum = i + 2;
    const isBad = tamperedHop > 0 && hopNum >= tamperedHop;
    const color = isBad ? "#f43f5e" : "#10b981";
    const pathId = `hopPath${i}`;
    const d = `M ${a.x + 48} ${a.y} Q ${(a.x + b.x) / 2} ${a.y - 42} ${b.x - 48} ${b.y}`;
    const hopData = run.trace[i + 1];
    handoffPaths.push(`
      <path id="${pathId}" d="${d}" fill="none" stroke="${color}" stroke-width="2.4" />
      <circle r="4" fill="${isBad ? "#fda4af" : "#38bdf8"}">
        <animateMotion dur="${1.6 + i * 0.3}s" repeatCount="indefinite" path="${d}" />
      </circle>
      <circle cx="${(a.x + b.x) / 2}" cy="${a.y - 22}" r="3.5" fill="${color}" />
      <text x="${(a.x + b.x) / 2}" y="${a.y - 28}" text-anchor="middle" fill="${isBad ? "#fda4af" : "#a7f3d0"}" font-size="9.5" font-weight="700">
        ${isBad && hopNum === tamperedHop ? "TAMPERED!" : `Ed25519 · ${hopData?.latencyMs || 180}ms`}
      </text>
    `);
  }

  const nodeBoxes = nodes
    .map((n, idx) => {
      const hop = run.trace[idx];
      const isBad = tamperedHop > 0 && idx + 1 >= tamperedHop;
      const stroke = isBad ? "#f43f5e" : "#38bdf8";
      return `
      <g transform="translate(${n.x - 62}, ${n.y - 26})">
        <rect width="124" height="54" rx="8" fill="#091326" stroke="${stroke}" stroke-width="1.6" />
        <text x="62" y="18" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="700">${idx + 1}. ${n.short}</text>
        <text x="62" y="31" text-anchor="middle" fill="#7dd3fc" font-size="8.8">${n.domain}</text>
        <text x="62" y="45" text-anchor="middle" fill="${isBad ? "#fda4af" : "#34d399"}" font-size="9" font-weight="700">
          Match ${(hop?.semanticScore * 100 || 92).toFixed(0)}% · Conf ${(hop?.confidence * 100 || 96).toFixed(0)}%
        </text>
      </g>`;
    })
    .join("");

  svg.innerHTML = `
    ${discoveryLines}
    ${handoffPaths.join("")}
    <g transform="translate(${coord.x - 95}, ${coord.y - 22})">
      <rect width="190" height="42" rx="9" fill="#101d3b" stroke="#818cf8" stroke-width="1.8" />
      <text x="95" y="17" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">${coord.label}</text>
      <text x="95" y="31" text-anchor="middle" fill="#a5b4fc" font-size="9.2">${coord.sub}</text>
    </g>
    ${nodeBoxes}
  `;
}

function renderRunView(run, tamperReport = null) {
  if (!run) return;
  const ver = tamperReport ? tamperReport.verification : run.verification;
  const receipts = tamperReport ? tamperReport.tamperedReceipts : run.receipts;

  el("engineBadge").textContent = `Engine: ${run.engineMode}`;
  el("activeScenarioTag").textContent = `Run ${run.runId}`;
  el("mLatency").textContent = `${run.summaryMetrics.totalLatencyMs} ms`;
  el("mConfidence").textContent = `${(run.summaryMetrics.averageConfidence * 100).toFixed(1)}%`;
  el("mCost").textContent = `$${run.summaryMetrics.totalCostUsd.toFixed(5)}`;
  el("mMerkle").textContent = `${ver.merkleChainTip.slice(0, 14)}...`;

  const ledgerBadge = el("ledgerBadge");
  const seal = el("verifySeal");
  const banner = el("tamperBanner");

  if (ver.verified) {
    ledgerBadge.className = "status-chip chip-green";
    ledgerBadge.textContent = `ED25519 CHAIN VERIFIED (${ver.totalReceipts}/${ver.totalReceipts})`;
    seal.className = "seal-ok";
    seal.textContent = `${ver.totalReceipts}/${ver.totalReceipts} SIGS VALID`;
    banner.className = "tamper-banner hidden";
  } else {
    ledgerBadge.className = "status-chip chip-red";
    ledgerBadge.textContent = "SECURITY ALERT: TAMPER REJECTED";
    seal.className = "seal-bad";
    seal.textContent = "CHAIN COMPROMISED";
    banner.className = "tamper-banner";
    banner.innerHTML = `<strong>ARBITER CRYPTOGRAPHIC INTERCEPT:</strong> Unauthorized mutation injected into <code>${escapeHtml(tamperReport?.attackedReceiptId || "hop-2")}</code>. Ed25519 detached signature &amp; SHA-256 hash chain rejected execution handoff immediately.`;
  }

  el("traceList").innerHTML = run.trace
    .map(
      (t) => `
      <div class="trace-item">
        <div class="trace-top">
          <div>
            <span class="trace-agent">Hop ${t.hopIndex}: ${escapeHtml(t.agentName)}</span>
            <span class="trace-domain">${escapeHtml(t.agentDomain)}</span>
          </div>
          <span class="trace-meta">Ed25519 Signed · ${t.latencyMs}ms · ${(t.confidence * 100).toFixed(0)}%</span>
        </div>
        <div class="trace-thought">${escapeHtml(t.thought)}</div>
        <div class="trace-decision">&rarr; ${escapeHtml(t.decision)}</div>
      </div>`
    )
    .join("");

  el("receiptList").innerHTML = receipts
    .map((r, i) => {
      const hv = ver.hops[i];
      return `
      <div class="receipt-card ${hv.valid ? "" : "invalid"}">
        <div class="rc-head">
          <span>#${r.hopIndex} ${escapeHtml(r.fromAgentId)} &rarr; ${escapeHtml(r.toAgentId)}</span>
          <span style="color:${hv.valid ? "#34d399" : "#fda4af"}">${hv.valid ? "✓ ED25519 VALID" : "✗ SIG REJECTED"}</span>
        </div>
        <div class="rc-row mono">Signer: <span>${escapeHtml(r.signerFingerprint)}</span></div>
        <div class="rc-row mono">Prev: <span>${r.prevHash.slice(0, 22)}...</span> | Hash: <span>${r.receiptHash.slice(0, 22)}...</span></div>
        <div class="rc-row mono">Sig: <span>${r.signature.slice(0, 44)}...</span></div>
        <div class="rc-row">Decision: <span>${escapeHtml(r.payloadSummary.decision)}</span></div>
        ${hv.issues.length ? `<div class="rc-issues">Blocked: ${escapeHtml(hv.issues.join(" + "))}</div>` : ""}
      </div>`;
    })
    .join("");

  renderTopologySvg(run, tamperReport);
}

function renderAgentCardInspector() {
  const items = [{ id: "hub", label: "Hub (.well-known)" }, ...state.agents.map((a) => ({ id: a.id, label: a.name }))];
  const sel = el("agentCardSelector");
  sel.innerHTML = items
    .map((it) => `<button class="agent-pill ${state.selectedCardId === it.id ? "active" : ""}" data-id="${it.id}">${escapeHtml(it.label)}</button>`)
    .join("");
  sel.querySelectorAll(".agent-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCardId = btn.dataset.id;
      renderAgentCardInspector();
    });
  });
  const target = state.selectedCardId === "hub" ? state.hubCard : state.agents.find((a) => a.id === state.selectedCardId);
  el("agentCardJson").textContent = JSON.stringify(target, null, 2);
}

let staticBundle = null;

async function runMeshScenario(overrideScenarioId = null, overrideIntent = null) {
  if (overrideScenarioId) {
    state.selectedScenarioId = overrideScenarioId;
    renderScenarios();
  }
  state.tamperReport = null;
  const customIntent = overrideIntent !== null ? String(overrideIntent).trim() : (el("customIntent")?.value.trim() || "");
  if (overrideIntent !== null && el("customIntent")) {
    el("customIntent").value = customIntent;
  }
  if (staticBundle) {
    const base = staticBundle.runsByScenario[state.selectedScenarioId] || staticBundle.latestRun;
    state.currentRun = customIntent
      ? { ...base, customIntent, engineMode: "Static Edge Replay (" + customIntent.slice(0, 28) + ")" }
      : base;
    state.stateVersion += 1;
    renderRunView(state.currentRun, null);
    return state.currentRun;
  }
  const res = await fetch("/api/mesh/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId: state.selectedScenarioId, customIntent })
  });
  state.currentRun = await res.json();
  state.stateVersion += 1;
  renderRunView(state.currentRun, null);
  return state.currentRun;
}

async function triggerTamperDemo() {
  if (!state.currentRun) return null;
  if (staticBundle) {
    state.tamperReport = staticBundle.tamperByScenario[state.selectedScenarioId] || staticBundle.defaultTamper;
    state.stateVersion += 1;
    switchRightTab("ledger");
    renderRunView(state.currentRun, state.tamperReport);
    return state.tamperReport;
  }
  const res = await fetch("/api/ledger/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ receipts: state.currentRun.receipts, tamper: true, targetHopIndex: 2 })
  });
  state.tamperReport = await res.json();
  state.stateVersion += 1;
  switchRightTab("ledger");
  renderRunView(state.currentRun, state.tamperReport);
  return state.tamperReport;
}

function switchRightTab(tab) {
  const isLedger = tab === "ledger";
  el("tabLedger")?.classList.toggle("active", isLedger);
  el("tabAgentCard")?.classList.toggle("active", !isLedger);
  el("ledgerView")?.classList.toggle("hidden", !isLedger);
  el("agentCardView")?.classList.toggle("hidden", isLedger && !document.body.classList.contains("ledger-focus-mode"));
}

const pageApi = {
  scenarioIds() {
    return state.scenarios.length
      ? state.scenarios.map((s) => s.id)
      : ["supply-chain-zero-landfill", "oss-cve-defense", "emergency-medical-sourcing"];
  },

  getState() {
    const run = state.currentRun;
    const ver = state.tamperReport ? state.tamperReport.verification : run?.verification;
    return {
      siteName: "NexusA2A",
      protocol: "Open Agentic Web + google-a2a/1.0 (.well-known/agent.json) + Ed25519 Hash-Chained Ledger",
      stateVersion: state.stateVersion,
      selectedScenarioId: state.selectedScenarioId,
      scenarios: state.scenarios.map((s) => ({
        id: s.id,
        title: s.title,
        badge: s.badge
      })),
      agents: state.agents.map((a) => ({
        id: a.id,
        name: a.name,
        domain: a.domain || a.provider?.organization || "",
        wellKnownUrl: a.wellKnownUrl || "",
        capabilities: (a.skills || []).map((sk) => sk.name || sk.id)
      })),
      currentRun: run ? {
        runId: run.runId,
        scenarioId: state.selectedScenarioId,
        engineMode: run.engineMode,
        customIntent: run.customIntent || "",
        summaryMetrics: run.summaryMetrics,
        verified: Boolean(ver?.verified),
        totalReceipts: ver?.totalReceipts ?? run.receipts?.length ?? 0,
        merkleChainTip: ver?.merkleChainTip || "",
        hops: (run.trace || []).map((t) => ({
          hopIndex: t.hopIndex,
          agentName: t.agentName,
          agentDomain: t.agentDomain,
          decision: t.decision,
          confidence: t.confidence,
          latencyMs: t.latencyMs
        }))
      } : null,
      tamperActive: Boolean(state.tamperReport),
      tamperSummary: state.tamperReport ? {
        attackedReceiptId: state.tamperReport.attackedReceiptId || "hop-2",
        verified: Boolean(state.tamperReport.verification?.verified)
      } : null,
      committedHandoffs: state.committedHandoffs.slice(),
      unsupported: [
        "Real financial transfers or on-chain mainnet settlement",
        "Modifying external agents' private keys or remote .well-known servers",
        "Issuing real production security patches or medical procurement orders"
      ]
    };
  },

  async selectScenario(scenarioId, customIntent = "") {
    const valid = state.scenarios.find((s) => s.id === scenarioId);
    if (!valid) {
      return {
        ok: false,
        field: "scenarioId",
        reason: `Unknown scenario "${scenarioId}". Choose one of: ${pageApi.scenarioIds().join(", ")}.`
      };
    }
    await runMeshScenario(scenarioId, customIntent);
    const s = pageApi.getState();
    return {
      ok: true,
      stateVersion: s.stateVersion,
      selectedScenarioId: s.selectedScenarioId,
      scenarioTitle: valid.title,
      runId: s.currentRun?.runId || "",
      verified: Boolean(s.currentRun?.verified),
      merkleChainTip: s.currentRun?.merkleChainTip || "",
      summaryMetrics: s.currentRun?.summaryMetrics || null
    };
  },

  async simulateTamperAttack() {
    if (!state.currentRun) {
      return { ok: false, reason: "No active mesh run to test. Run a scenario first." };
    }
    const report = await triggerTamperDemo();
    const badHop = report?.verification?.hops?.find((h) => !h.valid);
    return {
      ok: true,
      stateVersion: state.stateVersion,
      tamperActive: true,
      verified: false,
      attackedReceiptId: report?.attackedReceiptId || "hop-2",
      rejectedIssues: badHop?.issues || ["Ed25519 signature mismatch", "SHA-256 hash chain broken"]
    };
  },

  resetCleanChain() {
    if (!state.currentRun) {
      return { ok: false, reason: "No active mesh run to verify." };
    }
    state.tamperReport = null;
    state.stateVersion += 1;
    renderRunView(state.currentRun, null);
    const ver = state.currentRun.verification;
    return {
      ok: true,
      stateVersion: state.stateVersion,
      tamperActive: false,
      verified: Boolean(ver?.verified),
      totalReceipts: ver?.totalReceipts ?? 0,
      merkleChainTip: ver?.merkleChainTip || ""
    };
  },

  checkCommitHandoff(args = {}) {
    const name = typeof args.operatorName === "string" ? args.operatorName.trim() : "";
    if (!name) {
      return { ok: false, field: "operatorName", reason: "Please provide an operator name before anchoring a handoff receipt." };
    }
    if (!state.currentRun) {
      return { ok: false, reason: "There is no active mesh run to anchor." };
    }
    if (args.expectedVersion !== undefined && args.expectedVersion !== state.stateVersion) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Mesh state changed (expected version ${args.expectedVersion}, current is ${state.stateVersion}). Read the latest mesh state and try again.`
      };
    }
    const sc = state.scenarios.find((s) => s.id === state.selectedScenarioId);
    const ver = state.tamperReport ? state.tamperReport.verification : state.currentRun.verification;
    return {
      ok: true,
      operatorName: name,
      note: typeof args.note === "string" ? args.note.trim() : "",
      scenarioId: state.selectedScenarioId,
      scenarioTitle: sc?.title || state.selectedScenarioId,
      runId: state.currentRun.runId,
      verified: Boolean(ver?.verified),
      tamperActive: Boolean(state.tamperReport),
      totalReceipts: ver?.totalReceipts ?? state.currentRun.receipts?.length ?? 0,
      merkleChainTip: ver?.merkleChainTip || ""
    };
  },

  commitVerifiedHandoff(args = {}) {
    const check = pageApi.checkCommitHandoff(args);
    if (!check.ok) {
      return check;
    }
    const seq = String(state.committedHandoffs.length + 1).padStart(4, "0");
    const record = {
      anchorId: `NX-ANCHOR-${seq}`,
      runId: check.runId,
      scenarioId: check.scenarioId,
      scenarioTitle: check.scenarioTitle,
      operatorName: check.operatorName,
      note: check.note,
      merkleChainTip: check.merkleChainTip,
      totalReceipts: check.totalReceipts,
      committedAt: new Date().toISOString()
    };
    state.committedHandoffs.push(record);
    state.stateVersion += 1;
    const badge = el("ledgerBadge");
    if (badge) {
      badge.className = "status-chip chip-green";
      badge.textContent = `ANCHORED ${record.anchorId} (${record.totalReceipts}/${record.totalReceipts})`;
    }
    return {
      ok: true,
      stateVersion: state.stateVersion,
      ...record
    };
  }
};

export class App {
  static page = pageApi;
}

async function bootstrap() {
  const sRes = await fetch(new URL("./static-snapshot.json", import.meta.url));
  staticBundle = await sRes.json();
  const data = staticBundle;
  state.hubCard = data.hubCard;
  state.agents = data.agents;
  state.scenarios = data.scenarios;
  state.currentRun = data.latestRun;
  state.ready = true;

  renderScenarios();
  renderAgentCardInspector();
  renderRunView(state.currentRun, null);

  el("btnRunMesh")?.addEventListener("click", () => runMeshScenario());
  el("btnTamper")?.addEventListener("click", () => triggerTamperDemo());
  el("btnResetVerify")?.addEventListener("click", () => pageApi.resetCleanChain());
  el("tabLedger")?.addEventListener("click", () => switchRightTab("ledger"));
  el("tabAgentCard")?.addEventListener("click", () => switchRightTab("card"));

  const params = new URLSearchParams(window.location.search);
  if (params.get("view") === "ledger") {
    document.body.classList.add("ledger-focus-mode");
    el("agentCardView")?.classList.add("split-visible");
    state.selectedCardId = "policy-auditor";
    renderAgentCardInspector();
    await triggerTamperDemo();
  }
}

if (typeof window !== "undefined") {
  bootstrap();
}
