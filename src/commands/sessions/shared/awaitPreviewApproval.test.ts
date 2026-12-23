import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestPreviewDecision = vi.fn();
vi.mock("./requestPreviewDecision", () => ({
	requestPreviewDecision: () => requestPreviewDecision(),
}));
vi.mock("./deferToDaemon", () => ({ deferToDaemon: async () => false }));

import { awaitPreviewApproval } from "./awaitPreviewApproval";
import { closedPreviewLine } from "./closedPreviewMessage";

const request = {
	sessionId: "s1",
	requestId: "r1",
	title: "org/repo#4",
	body: "",
	prNumber: 4,
};
const options = { rejectIsOutcome: true, closeIsOutcome: true };

describe("awaitPreviewApproval when the caller finishes its own work", () => {
	let logged: string[];

	beforeEach(() => {
		logged = [];
		vi.spyOn(console, "log").mockImplementation((line: string) => {
			logged.push(line);
		});
	});
	afterEach(() => vi.restoreAllMocks());

	it("returns a closed preview after printing that it was closed", async () => {
		const closed = { decision: "reject", dismissed: true, checklist: [] };
		requestPreviewDecision.mockResolvedValue(closed);

		expect(await awaitPreviewApproval("Review", request, options)).toBe(closed);
		expect(closedPreviewLine(logged.join("\n"))).toContain('"org/repo#4"');
	});

	it("does not report a restarted review as closed", async () => {
		const restart = { decision: "reject", dismissed: true, restart: true };
		requestPreviewDecision.mockResolvedValue(restart);

		expect(await awaitPreviewApproval("Review", request, options)).toBe(
			restart,
		);
		expect(closedPreviewLine(logged.join("\n"))).toBeUndefined();
	});
});
