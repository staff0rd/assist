import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const daemon = vi.hoisted(() => ({
	replies: [] as Record<string, unknown>[],
}));

vi.mock("../daemon/connectToDaemon", () => ({
	connectToDaemon: async () =>
		Object.assign(new EventEmitter(), { write: vi.fn(), destroy: vi.fn() }),
}));
vi.mock("../daemon/readSocketLines", () => ({
	readSocketLines: (_socket: unknown, onLine: (line: string) => void) =>
		queueMicrotask(() => {
			for (const reply of daemon.replies) onLine(JSON.stringify(reply));
		}),
}));

import { requestPreviewDecision } from "./requestPreviewDecision";

const request = {
	sessionId: "1",
	requestId: "r2",
	title: "Plan",
	body: "",
	prNumber: null,
};
const approval = {
	type: "pr-decision",
	requestId: "r2",
	decision: "approve",
};

describe("requestPreviewDecision", () => {
	let logged: string[];

	beforeEach(() => {
		logged = [];
		vi.spyOn(console, "log").mockImplementation((message: string) => {
			logged.push(message);
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("prints the replaced preview and keeps waiting for the decision", async () => {
		daemon.replies = [
			{ type: "pr-preview-replaced", requestId: "r2", title: "Plan A" },
			approval,
		];

		expect(await requestPreviewDecision(request)).toMatchObject({
			decision: "approve",
		});
		expect(logged).toEqual([
			'This replaces the pending preview "Plan A", which is now closed without a decision.',
		]);
	});

	it("prints nothing about a replaced preview when asked to be quiet", async () => {
		daemon.replies = [
			{ type: "pr-preview-replaced", requestId: "r2", title: "Plan A" },
			approval,
		];
		await requestPreviewDecision(request, { quiet: true });
		expect(logged).toEqual([]);
	});

	it("prints nothing when no preview was replaced", async () => {
		daemon.replies = [approval];

		await requestPreviewDecision(request);

		expect(logged).toEqual([]);
	});

	it("stops waiting when its caller no longer needs an answer", async () => {
		daemon.replies = [];
		const caller = new AbortController();
		const waiting = requestPreviewDecision(request, { signal: caller.signal });
		caller.abort();
		await expect(waiting).rejects.toThrow("no longer waiting");
	});
});
