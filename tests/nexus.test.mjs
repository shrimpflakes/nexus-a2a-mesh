import test from "node:test";
import assert from "node:assert/strict";
import { AGENT_REGISTRY, buildHubAgentCard, discoverAgentsForIntent } from "../src/agent-cards.mjs";
import { AgentKeyring, VerifiableHandoffLedger, verifyReceiptChain, simulateTamperAttack } from "../src/crypto-receipts.mjs";
import { executeMeshRun } from "../src/gemini-mesh.mjs";
import { createNexusServer } from "../src/server.mjs";

test("1. Open Agentic Web (.well-known/agent.json) registry & semantic discovery router", () => {
  assert.equal(AGENT_REGISTRY.length, 4);
  const ids = AGENT_REGISTRY.map((a) => a.id);
  assert.deepEqual(ids, ["research-scout", "policy-auditor", "budget-optimizer", "execution-verifier"]);

  const hub = buildHubAgentCard("http://127.0.0.1:8787");
  assert.equal(hub.wellKnownUrl, "http://127.0.0.1:8787/.well-known/agent.json");
  assert.equal(hub.federatedPeers.length, 4);

  const discovered = discoverAgentsForIntent("Audit Scope-3 carbon compliance and zero-landfill budget routing");
  assert.equal(discovered.length, 4);
  assert.ok(discovered.every((d) => d.semanticScore >= 0.72));
  assert.ok(discovered[0].matchedKeywords.includes("carbon") || discovered[1].matchedKeywords.includes("zero-landfill"));
});

test("2. Gemini/Deterministic multi-hop orchestration produces 4 signed A2A handoffs", async () => {
  const ledger = new VerifiableHandoffLedger(new AgentKeyring());
  const result = await executeMeshRun({
    scenarioId: "oss-cve-defense",
    ledger,
    apiKey: ""
  });

  assert.equal(result.trace.length, 4);
  assert.equal(result.receipts.length, 4);
  assert.equal(result.verification.verified, true);
  assert.equal(result.verification.totalReceipts, 4);
  assert.ok(result.summaryMetrics.totalLatencyMs > 0);
  assert.ok(result.summaryMetrics.averageConfidence > 0.9);
});

test("3. Ed25519 receipt verification & cryptographic tamper interception", async () => {
  const ledger = new VerifiableHandoffLedger(new AgentKeyring());
  const run = await executeMeshRun({ scenarioId: "supply-chain-zero-landfill", ledger, apiKey: "" });

  const cleanCheck = verifyReceiptChain(run.receipts);
  assert.equal(cleanCheck.verified, true);

  const attack = simulateTamperAttack(run.receipts, 2);
  assert.equal(attack.verification.verified, false);
  const hop2 = attack.verification.hops.find((h) => h.hopIndex === 2);
  assert.equal(hop2.valid, false);
  assert.equal(hop2.signatureValid, false);
  assert.ok(hop2.issues.some((msg) => msg.includes("PAYLOAD_DIGEST_MISMATCH")));
  assert.ok(hop2.issues.some((msg) => msg.includes("ED25519_SIGNATURE_VERIFICATION_FAILED")));

  const brokenChain = structuredClone(run.receipts);
  brokenChain[2].prevHash = "f".repeat(64);
  const brokenCheck = verifyReceiptChain(brokenChain);
  assert.equal(brokenCheck.verified, false);
  assert.ok(brokenCheck.hops[2].issues.some((msg) => msg.includes("BROKEN_PREV_HASH_LINK")));
});

test("4. End-to-end HTTP gateway endpoints (/.well-known/agent.json, /api/mesh/run, /api/ledger/verify)", async () => {
  const server = createNexusServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const wkRes = await fetch(`${base}/.well-known/agent.json`);
    assert.equal(wkRes.status, 200);
    const wkJson = await wkRes.json();
    assert.equal(wkJson.id, "nexus-a2a-coordinator");
    assert.ok(wkJson.authentication.publicKeyFingerprint.startsWith("ed25519:"));

    const peerRes = await fetch(`${base}/.well-known/agents/policy-auditor/agent.json`);
    assert.equal(peerRes.status, 200);
    const peerJson = await peerRes.json();
    assert.equal(peerJson.id, "policy-auditor");
    assert.equal(peerJson.publicJwk.crv, "Ed25519");

    const runRes = await fetch(`${base}/api/mesh/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenarioId: "emergency-medical-sourcing" })
    });
    assert.equal(runRes.status, 200);
    const runJson = await runRes.json();
    assert.equal(runJson.verification.verified, true);

    const tamperRes = await fetch(`${base}/api/ledger/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receipts: runJson.receipts, tamper: true, targetHopIndex: 2 })
    });
    assert.equal(tamperRes.status, 200);
    const tamperJson = await tamperRes.json();
    assert.equal(tamperJson.verification.verified, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
