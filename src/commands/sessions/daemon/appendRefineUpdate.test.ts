import { describe, expect, it, vi } from "vitest";
import { appendRefineUpdate } from "./appendRefineUpdate";
import type { Session } from "./createSession";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const update = {
	id: "u1",
	repo: "acme/widgets",
	number: 14,
	criterion: 2,
	revised: "New wording",
};

function session(kind: string): Session {
	return {
		id: "7",
		openPreviewEntries: [
			{
				preview: {
					requestId: "r",
					title: "t",
					body: "{}",
					prNumber: null,
					kind,
				},
			},
		],
	} as unknown as Session;
}

describe("appendRefineUpdate", () => {
	it("appends the update to the open refine pane", () => {
		const s = session("github-issue-refine");
		expect(appendRefineUpdate(s, update).ok).toBe(true);
		expect(appendRefineUpdate(s, { ...update, id: "u2" }).ok).toBe(true);
		expect(
			s.openPreviewEntries?.[0]?.preview?.refineUpdates?.map((u) => u.id),
		).toEqual(["u1", "u2"]);
	});

	it("refuses when the session has no refine pane open", () => {
		const s = session("check");
		expect(appendRefineUpdate(s, update)).toEqual({
			ok: false,
			message: "This session has no open refine pane to update",
		});
		expect(s.openPreviewEntries?.[0]?.preview?.refineUpdates).toBeUndefined();
	});
});
