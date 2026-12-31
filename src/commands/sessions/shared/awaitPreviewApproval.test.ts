import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestPreviewDecision = vi.fn();
vi.mock("./requestPreviewDecision", () => ({
	requestPreviewDecision: (...args: unknown[]) =>
		requestPreviewDecision(...args),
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

describe("awaitPreviewApproval naming the preview", () => {
	let logged: string[];

	beforeEach(() => {
		logged = [];
		requestPreviewDecision.mockReset();
		vi.spyOn(console, "log").mockImplementation((line: string) => {
			logged.push(line);
		});
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
	});

	const sentRef = () => requestPreviewDecision.mock.calls[0][0].ref as string;

	it("names a preview it waits on itself the same way when it opens and is decided", async () => {
		vi.stubEnv("ASSIST_DEFERRED_RUN", "");
		requestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await awaitPreviewApproval("Review", request);

		const label = `"org/repo#4" (ref ${sentRef()})`;
		expect(sentRef()).toMatch(/^p[0-9a-f]{4}$/);
		expect(logged.slice(1)).toEqual([
			`Preview: ${label}`,
			`Decision on the preview ${label}:`,
		]);
	});

	it("names a rejected preview", async () => {
		requestPreviewDecision.mockResolvedValue({ decision: "reject" });
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.spyOn(process, "exit").mockImplementation((code) => {
			throw new Error(`exit ${code}`);
		});

		await expect(awaitPreviewApproval("Review", request)).rejects.toThrow(
			"exit 1",
		);
		expect(logged.at(-1)).toBe(
			`Decision on the preview "org/repo#4" (ref ${sentRef()}):`,
		);
	});

	it("uses the reference the daemon gave its own run", async () => {
		vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
		vi.stubEnv("ASSIST_PREVIEW_REF", "p1a2b");
		requestPreviewDecision.mockResolvedValue({ decision: "approve" });

		await awaitPreviewApproval("Review", request);

		expect(sentRef()).toBe("p1a2b");
		expect(logged.slice(1)).toEqual([
			'Decision on the preview "org/repo#4" (ref p1a2b):',
		]);
	});
});
