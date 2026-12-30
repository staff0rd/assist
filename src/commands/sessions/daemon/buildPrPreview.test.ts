import { describe, expect, it } from "vitest";
import { buildPrPreview } from "./buildPrPreview";

describe("buildPrPreview", () => {
	it.each([
		"pr",
		"github-issue",
		"github-issue-edit",
		"github-issue-comment",
	] as const)("keeps the staged screenshots of a %s preview", (kind) => {
		const preview = buildPrPreview(
			{
				requestId: "r1",
				title: "t",
				body: "b",
				screenshots: [{ path: "/staged/a.png", alt: "a" }],
			},
			kind,
			null,
		);

		expect(preview.screenshots).toEqual([{ path: "/staged/a.png", alt: "a" }]);
	});

	it("keeps where a new session starts, dropping details it cannot read", () => {
		const newSession = {
			type: "prompt",
			repo: "target",
			origin: "github.com/me/target",
			pin: "mac",
			harness: "codex",
			branch: { name: "feat/x", start: "held" },
		};
		const build = (value: unknown) =>
			buildPrPreview(
				{ requestId: "r1", title: "t", body: "b", newSession: value },
				"new-session",
				null,
			).newSession;

		expect(build(newSession)).toEqual(newSession);
		expect(build({ ...newSession, harness: "nope" })).toEqual({
			...newSession,
			harness: undefined,
		});
		expect(build({ type: "nope", repo: "target" })).toBeUndefined();
	});
});
