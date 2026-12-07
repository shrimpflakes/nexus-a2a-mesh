// NexusA2A — HTTP Server: .well-known/agent.json, Gemini Mesh API & Static Workbench
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AGENT_REGISTRY, buildHubAgentCard, getAgentById, discoverAgentsForIntent } from "./agent-cards.mjs";
import { AgentKeyring, VerifiableHandoffLedger, verifyReceiptChain, simulateTamperAttack } from "./crypto-receipts.mjs";
import { SCENARIOS, executeMeshRun } from "./gemini-mesh.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(__dirname, "..", "web");
const ROOT_DIR = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function createNexusApp() {
  const keyring = new AgentKeyring();
  const coordinatorKey = keyring.ensureAgentKey("nexus-a2a-coordinator");
  for (const agent of AGENT_REGISTRY) keyring.ensureAgentKey(agent.id);

  const ledger = new VerifiableHandoffLedger(keyring);
  let latestRunResult = null;

  const readyPromise = executeMeshRun({
    scenarioId: SCENARIOS[0].id,
    ledger
  }).then((res) => {
    latestRunResult = res;
    return res;
  });

  return { keyring, coordinatorKey, ledger, readyPromise, getLatest: () => latestRunResult, setLatest: (r) => { latestRunResult = r; } };
}

export function createNexusServer() {
  const app = createNexusApp();

  const server = http.createServer(async (req, res) => {
    try {
      await app.readyPromise;
      if (req.method === "OPTIONS") {
        res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" });
        return res.end();
      }

      const host = req.headers.host || "127.0.0.1:8787";
      const origin = `http://${host}`;
      const url = new URL(req.url || "/", origin);
      const pathname = url.pathname;

      if (req.method === "GET" && pathname === "/.well-known/agent.json") {
        return sendJson(res, 200, buildHubAgentCard(origin, app.coordinatorKey));
      }

      if (req.method === "GET" && pathname.startsWith("/.well-known/agents/") && pathname.endsWith("/agent.json")) {
        const agentId = pathname.split("/")[3];
        const card = getAgentById(agentId);
        if (!card) return sendJson(res, 404, { error: "Agent card not found" });
        const keyInfo = app.keyring.ensureAgentKey(card.id);
        return sendJson(res, 200, {
          ...card,
          publicKeyFingerprint: keyInfo.fingerprint,
          publicJwk: keyInfo.publicJwk
        });
      }

      if (req.method === "GET" && pathname === "/api/agents") {
        const queryIntent = url.searchParams.get("intent") || "";
        const enrichedAgents = AGENT_REGISTRY.map((a) => {
          const k = app.keyring.ensureAgentKey(a.id);
          return { ...a, publicKeyFingerprint: k.fingerprint, publicJwk: k.publicJwk };
        });
        return sendJson(res, 200, {
          protocol: "google-a2a/1.0-open-agentic-web",
          geminiLiveConfigured: Boolean(process.env.GEMINI_API_KEY),
          hubCard: buildHubAgentCard(origin, app.coordinatorKey),
          agents: enrichedAgents,
          scenarios: SCENARIOS,
          discoveredOrder: queryIntent ? discoverAgentsForIntent(queryIntent) : null,
          latestRun: app.getLatest()
        });
      }

      if (req.method === "POST" && pathname === "/api/mesh/run") {
        const body = await readJsonBody(req);
        const result = await executeMeshRun({
          scenarioId: body.scenarioId,
          customIntent: body.customIntent,
          ledger: app.ledger
        });
        app.setLatest(result);
        return sendJson(res, 200, result);
      }

      if ((req.method === "GET" || req.method === "POST") && pathname === "/api/ledger/verify") {
        const body = req.method === "POST" ? await readJsonBody(req) : {};
        const targetReceipts = Array.isArray(body.receipts)
          ? body.receipts
          : app.getLatest()?.receipts || [];
        const tamperDemo = Boolean(body.tamper);
        if (tamperDemo) {
          const attack = simulateTamperAttack(targetReceipts, Number(body.targetHopIndex || 2));
          return sendJson(res, 200, { mode: "tamper-attack-simulation", ...attack });
        }
        return sendJson(res, 200, {
          mode: "standard-verification",
          runId: app.getLatest()?.runId || null,
          verification: verifyReceiptChain(targetReceipts),
          receipts: targetReceipts
        });
      }

      if (req.method === "GET" && pathname === "/submit_portal.html") {
        const portalHtml = await fs.readFile(path.join(ROOT_DIR, "submit_portal.html"));
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(portalHtml);
      }

      const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      const safePath = path.normalize(path.join(WEB_DIR, relPath));
      if (!safePath.startsWith(WEB_DIR)) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const stat = await fs.stat(safePath).catch(() => null);
      if (!stat || !stat.isFile()) {
        return sendJson(res, 404, { error: "Not found" });
      }
      const ext = path.extname(safePath).toLowerCase();
      const content = await fs.readFile(safePath);
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      return res.end(content);
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  });

  return server;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 8787);
  const server = createNexusServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`[NexusA2A] Open Agentic Web Gateway & Gemini Mesh listening at http://127.0.0.1:${port}`);
    console.log(`[NexusA2A] Hub Agent Card: http://127.0.0.1:${port}/.well-known/agent.json`);
  });
}
