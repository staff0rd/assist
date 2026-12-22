import { describe, expect, it } from "vitest";
import { displayStatus } from "./displayStatus";
import type { SessionStatus } from "./types";
import { makeSessionInfo } from "../../../../test/mothers/makeSessionInfo";

const preview = {
	requestId: "req-1",
	title: "Bug title",
	body: "body",
	prNumber: null,
	kind: "pr" as const,
};

describe("displayStatus", () => {
	it("reads question while a backlog-item preview is pending", () => {
		for (const status of ["running", "waiting"] satisfies SessionStatus[])
			expect(
				displayStatus(
					makeSessionInfo({
						status,
						pendingPrPreview: { ...preview, kind: "backlog-item" },
					}),
				),
			).toBe("question");
	});

	it.each([
		"github-issue",
		"github-issue-edit",
		"github-issue-comment",
		"pr-comment",
	] as const)("reads question while a %s preview is pending", (kind) => {
		for (const status of ["running", "waiting"] satisfies SessionStatus[])
			expect(
				displayStatus(
					makeSessionInfo({ status, pendingPrPreview: { ...preview, kind } }),
				),
			).toBe("question");
	});

	it("reads waiting while a preview sits unreviewed", () => {
		expect(
			displayStatus(
				makeSessionInfo({ status: "running", pendingPrPreview: preview }),
			),
		).toBe("waiting");
	});

	it("stays running while only a show preview is open", () => {
		expect(
			displayStatus(
				makeSessionInfo({
					status: "running",
					pendingPrPreview: { ...preview, kind: "show" },
				}),
			),
		).toBe("running");
	});

	it("returns to the real status once the preview is cleared", () => {
		expect(displayStatus(makeSessionInfo({ status: "running" }))).toBe(
			"running",
		);
	});

	it("reads question while a question preview is pending", () => {
		for (const status of ["running", "waiting"] satisfies SessionStatus[])
			expect(
				displayStatus(
					makeSessionInfo({
						status,
						pendingPrPreview: { ...preview, kind: "question" },
					}),
				),
			).toBe("question");
	});

	it("reads check while a manual check preview is pending", () => {
		for (const status of ["running", "waiting"] satisfies SessionStatus[])
			expect(
				displayStatus(
					makeSessionInfo({
						status,
						pendingPrPreview: { ...preview, kind: "check" },
					}),
				),
			).toBe("check");
	});

	it("reads design while a design review is pending", () => {
		for (const status of ["running", "waiting"] satisfies SessionStatus[])
			expect(
				displayStatus(
					makeSessionInfo({
						status,
						pendingPrPreview: { ...preview, kind: "design" },
					}),
				),
			).toBe("design");
	});

	it("keeps a waiting session with a sign-off preview as waiting", () => {
		expect(
			displayStatus(
				makeSessionInfo({ status: "waiting", pendingPrPreview: preview }),
			),
		).toBe("waiting");
	});

	it("reads running while it works a turn resumed over the preview", () => {
		expect(
			displayStatus(
				makeSessionInfo({
					status: "running",
					pendingPrPreview: { ...preview, kind: "check" },
					resumedOverPreviews: ["req-1"],
				}),
			),
		).toBe("running");
	});

	it("shows the preview again once the resumed turn ends", () => {
		expect(
			displayStatus(
				makeSessionInfo({
					status: "waiting",
					pendingPrPreview: { ...preview, kind: "check" },
					resumedOverPreviews: ["req-1"],
				}),
			),
		).toBe("check");
	});

	it("keeps the preview state when resumed over a different preview", () => {
		expect(
			displayStatus(
				makeSessionInfo({
					status: "running",
					pendingPrPreview: { ...preview, kind: "check" },
					resumedOverPreviews: ["req-0"],
				}),
			),
		).toBe("check");
	});

	describe("with a Firefox prompt open", () => {
		const browserPrompt = { wants: "act on github.com", since: 1 };

		it("reads waiting while running", () => {
			expect(
				displayStatus(makeSessionInfo({ status: "running", browserPrompt })),
			).toBe("waiting");
		});

		it("lets a pending decision preview take precedence", () => {
			for (const kind of ["question", "design", "check"] as const)
				expect(
					displayStatus(
						makeSessionInfo({
							status: "running",
							browserPrompt,
							pendingPrPreview: { ...preview, kind },
						}),
					),
				).toBe(kind);
		});

		it("reads waiting when the turn was resumed over the preview", () => {
			expect(
				displayStatus(
					makeSessionInfo({
						status: "running",
						browserPrompt,
						pendingPrPreview: { ...preview, kind: "check" },
						resumedOverPreviews: ["req-1"],
					}),
				),
			).toBe("waiting");
		});

		it("leaves a finished status alone", () => {
			for (const status of [
				"done",
				"error",
				"stopped",
			] satisfies SessionStatus[])
				expect(displayStatus(makeSessionInfo({ status, browserPrompt }))).toBe(
					status,
				);
		});
	});

	it("leaves a finished status alone", () => {
		for (const status of ["done", "error", "stopped"] satisfies SessionStatus[])
			expect(
				displayStatus(makeSessionInfo({ status, pendingPrPreview: preview })),
			).toBe(status);
	});
});
