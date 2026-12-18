// Registers NexusA2A's page operations with the Open Agentic Web browser runtime.
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getMeshStateAction());
    actions.register(SiteActions.runMeshScenarioAction());
    actions.register(SiteActions.simulateTamperAttackAction());
    actions.register(SiteActions.resetCleanChainAction());
    actions.register(SiteActions.commitVerifiedHandoffAction());
  }

  static getMeshStateAction() {
    return {
      name: "get_mesh_state",
      description: "Read the live NexusA2A workbench state: the 3 cross-domain scenarios, the 4 federated .well-known/agent.json specialist agents, the current multi-hop run trace, Ed25519 signature verification status, tamper alert state, anchored handoff receipts, and the current stateVersion. Call this before answering about the mesh or before anchoring a handoff.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.getState(),
    };
  }

  static runMeshScenarioAction() {
    return {
      name: "run_mesh_scenario",
      description: "Switch to one of the 3 cross-domain mission scenarios (supply-chain-zero-landfill, oss-cve-defense, or emergency-medical-sourcing) and execute the 4-hop A2A mesh trace on the page. Returns the new stateVersion, verification status, and metrics.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["scenarioId"],
        properties: {
          scenarioId: {
            type: "string",
            enum: App.page.scenarioIds(),
            description: "Scenario ID from website_get_mesh_state.",
          },
          customIntent: {
            type: "string",
            maxLength: 200,
            description: "Optional custom mission intent text.",
          },
        },
      },
      execute: (args) => App.page.selectScenario(args.scenarioId, args.customIntent || ""),
    };
  }

  static simulateTamperAttackAction() {
    return {
      name: "simulate_tamper_attack",
      description: "Inject a simulated forged payload mutation at Hop #2 to demonstrate Ed25519 detached signature and SHA-256 hash-chain tamper rejection on the page. Returns the rejection details and updated stateVersion.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.simulateTamperAttack(),
    };
  }

  static resetCleanChainAction() {
    return {
      name: "reset_clean_chain",
      description: "Clear any simulated tamper attack and re-verify the clean Ed25519 hash-chained handoff ledger on the page. Returns the restored verification status and updated stateVersion.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => App.page.resetCleanChain(),
    };
  }

  static commitVerifiedHandoffAction() {
    return {
      name: "commit_verified_handoff",
      description: "Anchor the currently verified 4-hop Ed25519 handoff ledger as an irreversible demo audit record in this tab. First ask the visitor for their operatorName (and optional note). In the same turn before calling this, call website_get_mesh_state to obtain the current stateVersion and ensure tamperActive is false. The browser asks the visitor to confirm before committing.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["operatorName"],
        properties: {
          operatorName: {
            type: "string",
            maxLength: 80,
            description: "The operator name given by the visitor.",
          },
          note: {
            type: "string",
            maxLength: 240,
            description: "Optional audit note for the anchored handoff record.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Optional stateVersion from website_get_mesh_state to guard against concurrent state changes.",
          },
        },
      },
      execute: (args) => App.page.commitVerifiedHandoff(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
