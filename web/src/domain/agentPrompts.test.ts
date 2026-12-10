import { describe, expect, it } from "vitest";
import { ONYX_NETWORK } from "../config/network";
import { PREVIEW_ROUND_SNAPSHOT } from "./presets";
import { buildAgentPrompt } from "./agentPrompts";

describe("buildAgentPrompt", () => {
  it("builds round inspection & contribution prompt with live Onyx paths", () => {
    const prompt = buildAgentPrompt("round", PREVIEW_ROUND_SNAPSHOT);
    expect(prompt).toContain(ONYX_NETWORK.llmsTxtUrl);
    expect(prompt).toContain(ONYX_NETWORK.seedsquareRealmPath);
    expect(prompt).toContain(`Round #${PREVIEW_ROUND_SNAPSHOT.id}`);
    expect(prompt).toContain("Contribute");
    expect(prompt).toContain("before signing");
  });

  it("builds project submission prompt referencing RegisterProject", () => {
    const prompt = buildAgentPrompt("submit", PREVIEW_ROUND_SNAPSHOT);
    expect(prompt).toContain(ONYX_NETWORK.seedsquareRealmPath);
    expect(prompt).toContain("RegisterProject");
    expect(prompt).toContain("before broadcasting");
  });

  it("builds composable SDK prompt referencing live qfmath and svgchart packages", () => {
    const prompt = buildAgentPrompt("sdk", PREVIEW_ROUND_SNAPSHOT);
    expect(prompt).toContain(ONYX_NETWORK.qfmathPackagePath);
    expect(prompt).toContain(ONYX_NETWORK.svgchartPackagePath);
    expect(prompt).toContain("vm/qfile");
  });
});
