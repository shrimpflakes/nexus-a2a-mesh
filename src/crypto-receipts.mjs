// NexusA2A — Ed25519 Verifiable Handoff Receipts & Hash-Chained Ledger
import crypto from "node:crypto";

export function canonicalize(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map((item) => canonicalize(item)).join(",") + "]";
  }
  const keys = Object.keys(value).sort();
  return (
    "{" +
    keys
      .filter((k) => value[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`)
      .join(",") +
    "}"
  );
}

export function sha256Hex(input) {
  const raw = typeof input === "string" ? input : canonicalize(input);
  return crypto.createHash("sha256").update(raw, "utf8").digest("hex");
}

export class AgentKeyring {
  constructor() {
    this.keys = new Map();
  }

  ensureAgentKey(agentId) {
    if (!this.keys.has(agentId)) {
      const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
      const pubJwk = publicKey.export({ format: "jwk" });
      const pubSpkiHex = publicKey.export({ type: "spki", format: "der" }).toString("hex");
      const keyFingerprint = `ed25519:${sha256Hex(pubSpkiHex).slice(0, 20)}`;
      this.keys.set(agentId, {
        agentId,
        publicKey,
        privateKey,
        publicJwk: pubJwk,
        publicKeyHex: pubSpkiHex,
        fingerprint: keyFingerprint
      });
    }
    return this.keys.get(agentId);
  }

  getPublicDirectory() {
    const out = {};
    for (const [id, entry] of this.keys.entries()) {
      out[id] = {
        agentId: id,
        algorithm: "Ed25519",
        fingerprint: entry.fingerprint,
        publicJwk: entry.publicJwk
      };
    }
    return out;
  }
}

export const GENESIS_HASH = "0".repeat(64);

export class VerifiableHandoffLedger {
  constructor(keyring = new AgentKeyring()) {
    this.keyring = keyring;
    this.runs = new Map();
    this.latestRunId = null;
  }

  createRunSession(runId, scenarioTitle) {
    const session = {
      runId,
      scenarioTitle,
      createdAt: new Date().toISOString(),
      genesisHash: GENESIS_HASH,
      receipts: []
    };
    this.runs.set(runId, session);
    this.latestRunId = runId;
    return session;
  }

  appendHandoff({ runId, hopIndex, fromAgentId, toAgentId, intent, payloadSummary, confidence, metrics }) {
    const session = this.runs.get(runId);
    if (!session) throw new Error(`Unknown run session: ${runId}`);

    const signer = this.keyring.ensureAgentKey(fromAgentId);
    this.keyring.ensureAgentKey(toAgentId);

    const prevHash =
      session.receipts.length === 0
        ? session.genesisHash
        : session.receipts[session.receipts.length - 1].receiptHash;

    const unsignedEnvelope = {
      receiptId: `rcpt-${runId}-hop${hopIndex}`,
      runId,
      hopIndex,
      timestamp: new Date().toISOString(),
      fromAgentId,
      toAgentId,
      intent,
      payloadHash: sha256Hex(payloadSummary),
      payloadSummary,
      confidence,
      metrics,
      prevHash,
      signerFingerprint: signer.fingerprint
    };

    const canonicalPayload = canonicalize(unsignedEnvelope);
    const receiptHash = sha256Hex(canonicalPayload);
    const signatureHex = crypto
      .sign(null, Buffer.from(canonicalPayload, "utf8"), signer.privateKey)
      .toString("hex");

    const signedReceipt = {
      ...unsignedEnvelope,
      receiptHash,
      signature: signatureHex,
      algorithm: "Ed25519",
      publicJwk: signer.publicJwk
    };

    session.receipts.push(signedReceipt);
    return signedReceipt;
  }

  getRun(runId = this.latestRunId) {
    return runId ? this.runs.get(runId) || null : null;
  }
}

export function verifyReceiptChain(receipts = [], expectedGenesis = GENESIS_HASH) {
  const hopResults = [];
  let expectedPrev = expectedGenesis;
  let allValid = true;

  for (let i = 0; i < receipts.length; i++) {
    const r = receipts[i];
    const { receiptHash, signature, algorithm, publicJwk, ...unsignedEnvelope } = r;
    const issues = [];

    if (r.prevHash !== expectedPrev) {
      issues.push(`BROKEN_PREV_HASH_LINK (expected ${expectedPrev.slice(0, 12)}..., got ${String(r.prevHash).slice(0, 12)}...)`);
    }

    const recomputedPayloadHash = sha256Hex(r.payloadSummary);
    if (r.payloadHash !== recomputedPayloadHash) {
      issues.push("PAYLOAD_DIGEST_MISMATCH (payloadSummary mutated after signing)");
    }

    const canonicalPayload = canonicalize(unsignedEnvelope);
    const recomputedReceiptHash = sha256Hex(canonicalPayload);
    if (receiptHash !== recomputedReceiptHash) {
      issues.push("RECEIPT_HASH_MISMATCH (envelope fields tampered)");
    }

    let sigValid = false;
    try {
      const pubKey = crypto.createPublicKey({ key: publicJwk, format: "jwk" });
      sigValid = crypto.verify(
        null,
        Buffer.from(canonicalPayload, "utf8"),
        pubKey,
        Buffer.from(signature, "hex")
      );
    } catch (err) {
      issues.push(`INVALID_PUBLIC_KEY_OR_SIGNATURE_FORMAT (${err.message})`);
    }

    if (!sigValid) {
      issues.push("ED25519_SIGNATURE_VERIFICATION_FAILED");
    }

    const valid = issues.length === 0;
    if (!valid) allValid = false;

    hopResults.push({
      receiptId: r.receiptId,
      hopIndex: r.hopIndex,
      fromAgentId: r.fromAgentId,
      toAgentId: r.toAgentId,
      signerFingerprint: r.signerFingerprint,
      valid,
      signatureValid: sigValid,
      chainLinkValid: r.prevHash === expectedPrev,
      receiptHash,
      issues
    });

    expectedPrev = receiptHash;
  }

  return {
    verified: allValid && receipts.length > 0,
    totalReceipts: receipts.length,
    merkleChainTip: receipts.length ? receipts[receipts.length - 1].receiptHash : expectedGenesis,
    verifiedAt: new Date().toISOString(),
    hops: hopResults
  };
}

export function simulateTamperAttack(receipts = [], targetHopIndex = 2) {
  const cloned = structuredClone(receipts);
  const idx = cloned.findIndex((r) => r.hopIndex === targetHopIndex);
  const target = idx >= 0 ? cloned[idx] : cloned[0];
  if (target) {
    target.payloadSummary = {
      ...target.payloadSummary,
      decision: "FORGED_BYPASS_APPROVAL: Redirect $420,000 settlement to unverified offshore wallet & skip CSRD audit"
    };
  }
  return {
    tamperedReceipts: cloned,
    attackedReceiptId: target?.receiptId || null,
    verification: verifyReceiptChain(cloned)
  };
}
