import { describe, expect, it } from "vitest";
import { decideDraftGate } from "./decideDraftGate";

const prompt = (text: string) =>
	JSON.stringify({ type: "user", message: { content: text } });
const assistant = (...content: object[]) =>
	JSON.stringify({ type: "assistant", message: { content } });
const text = (value: string) => ({ type: "text", text: value });
const toolUse = (name: string, input: object) => ({
	type: "tool_use",
	name,
	input,
});
const toolResult = JSON.stringify({
	type: "user",
	message: { content: [{ type: "tool_result", content: "ok" }] },
});
const promise =
	"Fixed the yard runner. Next I'll draft a backlog item for gap 1.";

describe("decideDraftGate", () => {
	it("blocks a turn that promises a draft and makes none", () => {
		const reason = decideDraftGate([
			prompt("fix the yard runner"),
			assistant(toolUse("Bash", { command: "npm test" })),
			toolResult,
			assistant(text(promise)),
		]);
		expect(reason).toContain(`"Next I'll draft"`);
		expect(reason).toContain("remove the promise");
	});

	it("passes a turn that promises and drafts via the skill", () => {
		expect(
			decideDraftGate([
				prompt("fix the yard runner"),
				assistant(toolUse("Skill", { skill: "draft" })),
				toolResult,
				assistant(text(promise)),
			]),
		).toBeUndefined();
	});

	it("passes a turn that drafts via assist backlog add or propose", () => {
		for (const command of [
			'assist backlog add --name "gap 1"',
			"assist backlog propose x",
		])
			expect(
				decideDraftGate([
					prompt("go"),
					assistant(toolUse("Bash", { command })),
					toolResult,
					assistant(text(promise)),
				]),
			).toBeUndefined();
	});

	it("passes a turn that hands off via assist draft or bug --repo", () => {
		for (const command of [
			"cat <<'PROMPT' | assist draft --repo . - 2>&1\nfix it\nPROMPT",
			"cat p.md | assist bug --repo ~/git/other --confirmed - 2>&1",
			"assist draft - --repo other",
		])
			expect(
				decideDraftGate([
					prompt("go"),
					assistant(toolUse("Bash", { command })),
					toolResult,
					assistant(text(promise)),
				]),
			).toBeUndefined();
	});

	it("still blocks a local assist draft launch without --repo", () => {
		expect(
			decideDraftGate([
				prompt("go"),
				assistant(toolUse("Bash", { command: "assist draft --once" })),
				toolResult,
				assistant(text(promise)),
			]),
		).toBeDefined();
	});

	it("ignores a draft made in an earlier turn", () => {
		expect(
			decideDraftGate([
				prompt("first"),
				assistant(toolUse("Skill", { skill: "draft" })),
				toolResult,
				prompt("second"),
				assistant(text(promise)),
			]),
		).toBeDefined();
	});

	it("passes a reply that only quotes a past promise", () => {
		for (const quoted of [
			'The reply ended "Next I\'ll draft a backlog item for gap 1…" and nothing was drafted.',
			"The reply ended `Next I'll draft a backlog item` and nothing was drafted.",
			"The reply ended “I’ll draft a backlog item” and stopped.",
			"Filed the bug:\n\n> Next I'll draft a backlog item for gap 1\n\nDone.",
			"Repro:\n```\nNext I'll draft a backlog item\n```",
		])
			expect(
				decideDraftGate([prompt("file it"), assistant(text(quoted))]),
			).toBeUndefined();
	});

	it("passes a turn with no promise", () => {
		expect(
			decideDraftGate([prompt("hi"), assistant(text("All done."))]),
		).toBeUndefined();
	});

	it("does not treat hook feedback as a new prompt", () => {
		expect(
			decideDraftGate([
				prompt("go"),
				assistant(toolUse("Skill", { skill: "draft" })),
				toolResult,
				JSON.stringify({
					type: "user",
					isMeta: true,
					message: { content: "Stop hook feedback:\nYour reply says" },
				}),
				assistant(text(promise)),
			]),
		).toBeUndefined();
	});
});
