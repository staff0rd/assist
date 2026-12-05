import { describe, expect, it } from "vitest";
import { makeBacklogItem } from "../../test/mothers/makeBacklogItem";
import { buildAuthoredPhasePrompt } from "./buildAuthoredPhasePrompt";
import type { PlanPhase } from "./types";

const phase: PlanPhase = { name: "Phase 1", tasks: [{ task: "do it" }] };

describe("buildAuthoredPhasePrompt", () => {
	it("injects /jira started as the first step on phase 1 when a jiraKey is set", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ jiraKey: "BAD-671" }),
			1,
			phase,
		);

		expect(prompt).toContain("/jira started BAD-671");
		expect(prompt.indexOf("/jira started BAD-671")).toBeLessThan(
			prompt.indexOf("Focus ONLY on this phase."),
		);
	});

	it("omits the /jira started instruction on phase 1 when there is no jiraKey", () => {
		const prompt = buildAuthoredPhasePrompt(makeBacklogItem(), 1, phase);

		expect(prompt).not.toContain("/jira started");
	});

	it("omits the /jira started instruction for phase 2 even when a jiraKey is set", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ jiraKey: "BAD-671" }),
			2,
			phase,
		);

		expect(prompt).not.toContain("/jira started");
	});

	it("injects /github started as the first step on phase 1 when a githubIssue is set", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ githubIssue: "staff0rd/assist#5" }),
			1,
			phase,
		);

		expect(prompt).toContain("/github started staff0rd/assist#5");
		expect(prompt.indexOf("/github started staff0rd/assist#5")).toBeLessThan(
			prompt.indexOf("Focus ONLY on this phase."),
		);
	});

	it("omits the /github started instruction on phase 1 when there is no githubIssue", () => {
		const prompt = buildAuthoredPhasePrompt(makeBacklogItem(), 1, phase);

		expect(prompt).not.toContain("/github started");
	});

	it("omits the /github started instruction for phase 2 even when a githubIssue is set", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ githubIssue: "staff0rd/assist#5" }),
			2,
			phase,
		);

		expect(prompt).not.toContain("/github started");
	});

	describe("commitBeforePhaseEnd", () => {
		it("leaves the prompt unchanged when the flag is off", () => {
			const prompt = buildAuthoredPhasePrompt(makeBacklogItem(), 1, phase, {
				commitBeforePhaseEnd: false,
			});

			expect(prompt).not.toContain("/commit");
			expect(prompt).toBe(
				buildAuthoredPhasePrompt(makeBacklogItem(), 1, phase),
			);
		});

		it("instructs the agent to commit before phase-done when the flag is on", () => {
			const prompt = buildAuthoredPhasePrompt(makeBacklogItem(), 1, phase, {
				commitBeforePhaseEnd: true,
			});

			expect(prompt).toContain(
				"Once verify passes, run /commit to commit the work before marking this phase as done.",
			);
			expect(prompt.indexOf("/verify")).toBeLessThan(prompt.indexOf("/commit"));
			expect(prompt.indexOf("/commit")).toBeLessThan(
				prompt.indexOf("assist backlog phase-done"),
			);
		});
	});

	it("never mentions manual checks, even when the item has them", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ manualChecks: ["click the button"] }),
			1,
			phase,
			{ commitBeforePhaseEnd: true },
		);

		expect(prompt.toLowerCase()).not.toContain("manual check");
		expect(prompt).not.toContain("click the button");
		expect(prompt).not.toContain("ask-check");
	});

	it("asks a parallel phase to land on the item branch before phase-done", () => {
		const prompt = buildAuthoredPhasePrompt(
			makeBacklogItem({ id: 7 }),
			2,
			phase,
			{
				commitBeforePhaseEnd: false,
				land: true,
			},
		);

		expect(prompt).toContain("assist backlog land");
		expect(prompt.indexOf("assist backlog land")).toBeLessThan(
			prompt.indexOf("assist backlog phase-done"),
		);
		expect(prompt).toContain(
			"Once it has landed, run: assist backlog phase-done",
		);
	});

	it("leaves landing out of a phase running on the item branch", () => {
		expect(buildAuthoredPhasePrompt(makeBacklogItem(), 2, phase)).not.toContain(
			"assist backlog land",
		);
	});
});
