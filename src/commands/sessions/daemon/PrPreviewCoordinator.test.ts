import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { defaultShowTitle } from "../shared/defaultShowTitle";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { toSessionInfo } from "./toSessionInfo";

function makeClient(): SessionClient & { sent: Record<string, unknown>[] } {
	const sent: Record<string, unknown>[] = [];
	return { sent, send: (data: string) => sent.push(JSON.parse(data)) };
}

function makeSessions(...ids: string[]): Map<string, Session> {
	return new Map(ids.map((id) => [id, makeSession({ id })]));
}

/** The preview the session reports to views as pending. */
function pendingOf(sessions: Map<string, Session>, id: string) {
	const session = sessions.get(id);
	return session ? toSessionInfo(session).pendingPrPreview : undefined;
}

function openIds(sessions: Map<string, Session>, id: string) {
	return sessions.get(id)?.openPreviewEntries?.map((e) => e.preview.requestId);
}

function previewMsg(sessionId: string, requestId: string) {
	return {
		type: "pr-preview",
		sessionId,
		requestId,
		title: "Add feature",
		body: "## What\n\nstuff",
		prNumber: null,
	};
}

function showMsg(requestId: string, title: string, body = "body") {
	return { ...previewMsg("1", requestId), kind: "show", title, body };
}

describe("PrPreviewCoordinator", () => {
	it("stores the preview on the session and notifies", () => {
		const sessions = makeSessions("1");
		const notify = vi.fn();
		const coord = new PrPreviewCoordinator(sessions, notify);

		coord.set(makeClient(), previewMsg("1", "r1"));

		expect(pendingOf(sessions, "1")).toMatchObject({
			requestId: "r1",
			title: "Add feature",
			prNumber: null,
		});
		expect(notify).toHaveBeenCalled();
	});

	it("carries the resolved draft state onto a new-PR preview", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());

		coord.set(makeClient(), { ...previewMsg("1", "r1"), draft: true });

		expect(pendingOf(sessions, "1")?.draft).toBe(true);
	});

	it("leaves the draft state off an update to an existing PR", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());

		coord.set(makeClient(), {
			...previewMsg("1", "r1"),
			prNumber: 42,
			draft: true,
		});

		expect(pendingOf(sessions, "1")?.draft).toBeUndefined();
	});

	it("replies with an error for an unknown session", () => {
		const client = makeClient();
		const coord = new PrPreviewCoordinator(makeSessions(), vi.fn());

		coord.set(client, previewMsg("9", "r1"));

		expect(client.sent[0]).toMatchObject({ type: "error" });
	});

	it("delivers the decision to the waiting client and clears the preview", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "approve",
			screenshots: ["![a](u1)"],
		});

		expect(client.sent.at(-1)).toMatchObject({
			type: "pr-decision",
			requestId: "r1",
			decision: "approve",
			screenshots: ["![a](u1)"],
		});
		expect(pendingOf(sessions, "1")).toBeUndefined();
	});

	it("forwards the Review and Post chain choices to the waiting client", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "approve",
			reviewAfter: true,
			announceAfter: false,
		});

		expect(client.sent.at(-1)).toMatchObject({
			reviewAfter: true,
			announceAfter: false,
		});
	});

	it("carries the also-to-channel request to the pane and the choice back", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, {
			...previewMsg("1", "r1"),
			kind: "slack-post",
			alsoToChannel: false,
		});
		expect(pendingOf(sessions, "1")?.alsoToChannel).toBe(false);

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "approve",
			alsoToChannel: true,
		});

		expect(client.sent.at(-1)).toMatchObject({ alsoToChannel: true });
	});

	it("carries the text a preview replaces to the pane", () => {
		const sessions = makeSessions("1", "2");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());

		coord.set(makeClient(), {
			...previewMsg("1", "r1"),
			previousBody: "old text",
		});
		coord.set(makeClient(), previewMsg("2", "r2"));

		expect(pendingOf(sessions, "1")?.previousBody).toBe("old text");
		expect(pendingOf(sessions, "2")?.previousBody).toBeUndefined();
	});

	it("keeps the canStart marker only on a backlog-item preview", () => {
		const sessions = makeSessions("1", "2");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());

		coord.set(makeClient(), {
			...previewMsg("1", "r1"),
			kind: "backlog-item",
			canStart: true,
			startOrigin: "github.com/me/other",
		});
		coord.set(makeClient(), {
			...previewMsg("2", "r2"),
			canStart: true,
			startOrigin: "github.com/me/other",
		});

		expect(pendingOf(sessions, "1")).toMatchObject({
			canStart: true,
			startOrigin: "github.com/me/other",
		});
		expect(pendingOf(sessions, "2")?.canStart).toBeUndefined();
		expect(pendingOf(sessions, "2")?.startOrigin).toBeUndefined();
	});

	it("forwards the autostart choice to the waiting client", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "approve",
			autostart: true,
		});

		expect(client.sent.at(-1)).toMatchObject({ autostart: true });
	});

	it("approves a startable backlog-item preview at once with autostart when yolo and Auto start are on", () => {
		const sessions = new Map([
			["1", makeSession({ id: "1", autoApprove: true, yolo: true })],
		]);
		const notify = vi.fn();
		const coord = new PrPreviewCoordinator(sessions, notify);
		const client = makeClient();

		coord.set(client, {
			...previewMsg("1", "r1"),
			kind: "backlog-item",
			canStart: true,
		});

		expect(client.sent.at(-1)).toMatchObject({
			type: "pr-decision",
			requestId: "r1",
			decision: "approve",
			autostart: true,
		});
		expect(pendingOf(sessions, "1")).toBeUndefined();
		expect(notify).toHaveBeenCalled();
	});

	it("approves a yolo refine session's startable plan update with autostart", () => {
		const sessions = new Map([
			[
				"1",
				makeSession({
					id: "1",
					commandType: "assist",
					assistArgs: ["refine", "--once", "254"],
					autoApprove: true,
					yolo: true,
				}),
			],
		]);
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();

		coord.set(client, {
			...previewMsg("1", "r1"),
			title: "Update the plan for a254: Thing",
			kind: "backlog-item",
			canStart: true,
		});

		expect(client.sent.at(-1)).toMatchObject({
			type: "pr-decision",
			decision: "approve",
			autostart: true,
		});
	});

	it.each([
		["a startable preview while Auto start is off", false, "backlog-item"],
		["a startable preview while Auto start is on", true, "backlog-item"],
		["a non-startable preview while Auto start is on", true, "pr-comment"],
		["a PR preview while Auto start is on", true, "pr"],
	])("waits for the user on %s", (_label, autoApprove, kind) => {
		const sessions = new Map([["1", makeSession({ id: "1", autoApprove })]]);
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();

		coord.set(client, { ...previewMsg("1", "r1"), kind, canStart: true });

		expect(client.sent).toEqual([]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r1");
	});

	it("forwards inline comments to the waiting client on rejection", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));

		const comments = [{ quote: "stuff", note: "expand this" }];
		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "reject",
			comments,
		});

		expect(client.sent.at(-1)).toMatchObject({
			type: "pr-decision",
			decision: "reject",
			comments,
		});
	});

	it("ignores a decision whose requestId does not match the pending preview", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));
		const before = client.sent.length;

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "stale",
			decision: "reject",
		});

		expect(client.sent.length).toBe(before);
		expect(pendingOf(sessions, "1")).toBeDefined();
	});

	it("clears a pending preview when its waiting client disconnects", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, previewMsg("1", "r1"));

		coord.clearWaiter(client);

		expect(pendingOf(sessions, "1")).toBeUndefined();
	});

	it("supersedes a pending preview in place when another blocking preview arrives", () => {
		const sessions = makeSessions("1");
		const notify = vi.fn();
		const coord = new PrPreviewCoordinator(sessions, notify);
		const oldWaiter = makeClient();
		const newWaiter = makeClient();
		coord.set(oldWaiter, { ...previewMsg("1", "r1"), kind: "ask" });

		coord.set(newWaiter, { ...previewMsg("1", "r2"), kind: "ask" });
		coord.clearWaiter(oldWaiter);

		expect(oldWaiter.sent).toEqual([
			{ type: "pr-superseded", requestId: "r1", supersededBy: "r2" },
		]);
		expect(pendingOf(sessions, "1")).toMatchObject({
			requestId: "r2",
			supersedes: "r1",
		});
		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r2",
			decision: "approve",
		});
		expect(newWaiter.sent.at(-1)).toMatchObject({
			type: "pr-decision",
			requestId: "r2",
		});
	});

	it("does not supersede anything when a show arrives over a pending preview", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const waiter = makeClient();
		coord.set(waiter, { ...previewMsg("1", "r1"), kind: "ask" });

		coord.set(makeClient(), { ...previewMsg("1", "r2"), kind: "show" });

		expect(waiter.sent).toEqual([]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r1");
	});

	it("replaces a show with a blocking preview without a supersede", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const shower = makeClient();
		coord.set(shower, { ...previewMsg("1", "r1"), kind: "show" });

		coord.set(makeClient(), { ...previewMsg("1", "r2"), kind: "ask" });

		expect(shower.sent).toEqual([{ type: "show-ack", requestId: "r1" }]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r2");
		expect(pendingOf(sessions, "1")?.supersedes).toBeUndefined();
	});

	it("keeps a show preview after its sending client disconnects", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const client = makeClient();
		coord.set(client, { ...previewMsg("1", "r1"), kind: "show" });

		coord.clearWaiter(client);

		expect(pendingOf(sessions, "1")?.kind).toBe("show");
	});

	it("clears a show preview when the user closes it", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		coord.set(makeClient(), { ...previewMsg("1", "r1"), kind: "show" });

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "reject",
		});

		expect(pendingOf(sessions, "1")).toBeUndefined();
	});

	it("acknowledges a show so its sender can exit", () => {
		const client = makeClient();
		const coord = new PrPreviewCoordinator(makeSessions("1"), vi.fn());

		coord.set(client, { ...previewMsg("1", "r1"), kind: "show" });

		expect(client.sent.at(-1)).toMatchObject({
			type: "show-ack",
			requestId: "r1",
		});
	});

	it("opens a later show alongside an earlier one", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		coord.set(makeClient(), showMsg("r1", "First"));

		coord.set(makeClient(), showMsg("r2", "Second"));

		expect(openIds(sessions, "1")).toEqual(["r2", "r1"]);
	});

	it("replaces a show with the same title in place", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		coord.set(makeClient(), showMsg("r1", "Other"));
		coord.set(makeClient(), showMsg("r2", "My prompt", "old"));
		coord.set(makeClient(), showMsg("r3", "Newest"));
		const shower = makeClient();

		coord.set(shower, showMsg("r4", "My prompt", "revised"));

		expect(openIds(sessions, "1")).toEqual(["r3", "r4", "r1"]);
		expect(sessions.get("1")?.openPreviewEntries?.[1].preview).toMatchObject({
			title: "My prompt",
			body: "revised",
			supersedes: "r2",
		});
		expect(shower.sent).toEqual([{ type: "show-ack", requestId: "r4" }]);
	});

	it("opens untitled shows alongside each other", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		coord.set(makeClient(), showMsg("r1", defaultShowTitle));

		coord.set(makeClient(), showMsg("r2", defaultShowTitle));

		expect(openIds(sessions, "1")).toEqual(["r2", "r1"]);
	});

	it("opens a show alongside a decision preview with the same title", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const waiter = makeClient();
		coord.set(waiter, { ...showMsg("r1", "My prompt"), kind: "ask" });

		coord.set(makeClient(), showMsg("r2", "My prompt"));

		expect(openIds(sessions, "1")).toEqual(["r2", "r1"]);
		expect(waiter.sent).toEqual([]);
	});

	it("opens a show as a tab beside a pending approval without disturbing it", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const waiter = makeClient();
		coord.set(waiter, {
			...previewMsg("1", "r1"),
			kind: "high-level-review",
			prNumber: 7,
		});
		const shower = makeClient();

		coord.set(shower, { ...previewMsg("1", "r2"), kind: "show" });

		expect(shower.sent.at(-1)).toMatchObject({
			type: "show-ack",
			requestId: "r2",
		});
		expect(openIds(sessions, "1")).toEqual(["r2", "r1"]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r1");
		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r2",
			decision: "reject",
		});
		expect(openIds(sessions, "1")).toEqual(["r1"]);
		expect(waiter.sent).toHaveLength(0);
		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "approve",
		});
		expect(waiter.sent.at(-1)).toMatchObject({ decision: "approve" });
	});

	it("keeps a show open when the approval beside it is decided", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const waiter = makeClient();
		coord.set(waiter, previewMsg("1", "r1"));
		coord.set(makeClient(), { ...previewMsg("1", "r2"), kind: "show" });

		coord.decide({
			type: "pr-decision",
			sessionId: "1",
			requestId: "r1",
			decision: "reject",
		});

		expect(waiter.sent.at(-1)).toMatchObject({ decision: "reject" });
		expect(openIds(sessions, "1")).toEqual(["r2"]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r2");
	});

	it("keeps an open show when a new blocking preview arrives", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		coord.set(makeClient(), { ...previewMsg("1", "r1"), kind: "show" });

		coord.set(makeClient(), { ...previewMsg("1", "r2"), kind: "ask" });

		expect(openIds(sessions, "1")).toEqual(["r2", "r1"]);
		expect(pendingOf(sessions, "1")?.requestId).toBe("r2");
	});

	it("never lets a show supersede a decision preview", () => {
		const sessions = makeSessions("1");
		const coord = new PrPreviewCoordinator(sessions, vi.fn());
		const waiter = makeClient();
		coord.set(waiter, { ...previewMsg("1", "r1"), kind: "ask" });

		coord.set(makeClient(), { ...previewMsg("1", "r2"), kind: "show" });
		coord.set(makeClient(), { ...previewMsg("1", "r3"), kind: "ask" });

		expect(openIds(sessions, "1")).toEqual(["r2", "r3"]);
		expect(waiter.sent.at(-1)).toMatchObject({ type: "pr-superseded" });
	});
});
