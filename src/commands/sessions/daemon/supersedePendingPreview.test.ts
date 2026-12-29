import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionProcess } from "../../../shared/harnessAdapters/types";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";

function makeClient(): SessionClient & { sent: Record<string, unknown>[] } {
	const sent: Record<string, unknown>[] = [];
	return { sent, send: (data: string) => sent.push(JSON.parse(data)) };
}

function sdkSession(stopTask: (taskId: string) => Promise<void>): Session {
	const pty = {
		sdk: { onEvent: vi.fn(), send: vi.fn(), interrupt: vi.fn(), stopTask },
	} as unknown as SessionProcess;
	return makeSession({ id: "1", pty });
}

function ask(requestId: string, taskId?: string, previewKey = "ask") {
	return {
		type: "pr-preview",
		sessionId: "1",
		requestId,
		title: "Question",
		body: "{}",
		prNumber: null,
		kind: "ask",
		taskId,
		previewKey,
	};
}

describe("supersedePendingPreview", () => {
	it("stops the superseded SDK task instead of letting it exit", async () => {
		const stopTask = vi.fn().mockResolvedValue(undefined);
		const coord = new PrPreviewCoordinator(
			new Map([["1", sdkSession(stopTask)]]),
			vi.fn(),
		);
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1", "bold00001"));

		coord.set(makeClient(), ask("r2", "bnew00002"));
		await vi.waitFor(() => expect(stopTask).toHaveBeenCalled());

		expect(stopTask).toHaveBeenCalledWith("bold00001");
		expect(oldWaiter.sent).toEqual([]);
	});

	it("does not stop a command that replaces its own preview", () => {
		const stopTask = vi.fn();
		const coord = new PrPreviewCoordinator(
			new Map([["1", sdkSession(stopTask)]]),
			vi.fn(),
		);
		const waiter = makeClient();
		coord.set(waiter, ask("r1", "bsame0001"));

		coord.set(makeClient(), ask("r2", "bsame0001"));

		expect(stopTask).not.toHaveBeenCalled();
		expect(waiter.sent).toEqual([
			{ type: "pr-superseded", requestId: "r1", supersededBy: "r2" },
		]);
	});

	it("tells the waiter it was superseded when the stop fails", async () => {
		const stopTask = vi.fn().mockRejectedValue(new Error("No task found"));
		const coord = new PrPreviewCoordinator(
			new Map([["1", sdkSession(stopTask)]]),
			vi.fn(),
		);
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1", "bold00001"));

		coord.set(makeClient(), ask("r2"));

		await vi.waitFor(() =>
			expect(oldWaiter.sent).toEqual([
				{ type: "pr-superseded", requestId: "r1", supersededBy: "r2" },
			]),
		);
	});

	it("tells the waiter it was superseded when it is not a known task", () => {
		const stopTask = vi.fn();
		const coord = new PrPreviewCoordinator(
			new Map([["1", sdkSession(stopTask)]]),
			vi.fn(),
		);
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1"));

		coord.set(makeClient(), ask("r2", "bnew00002"));

		expect(stopTask).not.toHaveBeenCalled();
		expect(oldWaiter.sent).toEqual([
			{ type: "pr-superseded", requestId: "r1", supersededBy: "r2" },
		]);
	});

	it("opens a preview from another command alongside the pending one", () => {
		const stopTask = vi.fn();
		const session = sdkSession(stopTask);
		const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1", "bold00001", "prs wontfix 11"));
		const newClient = makeClient();

		coord.set(newClient, ask("r2", "bnew00002", "prs review-reply 42"));

		expect(stopTask).not.toHaveBeenCalled();
		expect(oldWaiter.sent).toEqual([]);
		expect(newClient.sent).toEqual([]);
		expect(session.openPreviewEntries?.map((e) => e.preview.requestId)).toEqual(
			["r2", "r1"],
		);

		coord.decide({ sessionId: "1", requestId: "r1", decision: "approve" });
		expect(oldWaiter.sent).toEqual([
			expect.objectContaining({ type: "pr-decision", requestId: "r1" }),
		]);
		expect(newClient.sent).toEqual([]);
		expect(session.openPreviewEntries?.map((e) => e.preview.requestId)).toEqual(
			["r2"],
		);
	});

	it("opens the same command for another target alongside", () => {
		const session = sdkSession(vi.fn());
		const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1", undefined, "prs wontfix 11"));

		coord.set(makeClient(), ask("r2", undefined, "prs wontfix 12"));

		expect(oldWaiter.sent).toEqual([]);
		expect(session.openPreviewEntries).toHaveLength(2);
	});

	it("keeps new issue previews with different titles open, each decided on its own", () => {
		const session = sdkSession(vi.fn());
		const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		const waiterA = makeClient();
		const waiterB = makeClient();

		coord.set(
			waiterA,
			ask("r1", undefined, "github issue create acme/widgets A"),
		);
		coord.set(
			waiterB,
			ask("r2", undefined, "github issue create acme/widgets B"),
		);

		expect(session.openPreviewEntries?.map((e) => e.preview.requestId)).toEqual(
			["r2", "r1"],
		);

		coord.decide({ sessionId: "1", requestId: "r1", decision: "reject" });
		coord.decide({ sessionId: "1", requestId: "r2", decision: "approve" });

		expect(waiterA.sent).toEqual([
			expect.objectContaining({ requestId: "r1", decision: "reject" }),
		]);
		expect(waiterB.sent).toEqual([
			expect.objectContaining({ requestId: "r2", decision: "approve" }),
		]);
	});

	it("supersedes in place, keeping the tab's position", () => {
		const session = sdkSession(vi.fn());
		const coord = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		const oldWaiter = makeClient();
		coord.set(oldWaiter, ask("r1", undefined, "prs wontfix 11"));
		coord.set(makeClient(), ask("r2", undefined, "ask"));

		const newWaiter = makeClient();
		coord.set(newWaiter, ask("r3", undefined, "prs wontfix 11"));

		expect(newWaiter.sent).toEqual([
			{ type: "pr-preview-replaced", requestId: "r3", title: "Question" },
		]);

		expect(oldWaiter.sent).toEqual([
			{ type: "pr-superseded", requestId: "r1", supersededBy: "r3" },
		]);
		expect(
			session.openPreviewEntries?.map((e) => [
				e.preview.requestId,
				e.preview.supersedes,
			]),
		).toEqual([
			["r2", undefined],
			["r3", "r1"],
		]);
	});
});
