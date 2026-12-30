import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { restoreBase } from "./restoreBase";
import { toPersistedSession } from "./toPersistedSession";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const client = (): SessionClient => ({ send: vi.fn() });

function open(coord: PrPreviewCoordinator, requestId: string, key: string) {
	coord.set(client(), {
		sessionId: "1",
		requestId,
		title: requestId,
		body: "",
		prNumber: null,
		kind: "ask",
		previewKey: key,
	});
}

function show(
	coord: PrPreviewCoordinator,
	requestId: string,
	title = requestId,
) {
	coord.set(client(), {
		sessionId: "1",
		requestId,
		title,
		body: "",
		prNumber: null,
		kind: "show",
	});
}

const command = (previewKey: string) => ({
	argv: ["ask", previewKey],
	cwd: "/repo",
	previewKey,
});

function openIds(session: Session) {
	return session.openPreviewEntries?.map((e) => e.preview.requestId);
}

/** Persists a session with previews open under keys `a`, `b`, `c` (newest
 * first), then restores it as a daemon restart would. */
function restartedSession() {
	const before = makeSession({
		id: "1",
		deferredCommands: [command("c"), command("b"), command("a")],
	});
	const coord = new PrPreviewCoordinator(new Map([["1", before]]), vi.fn());
	for (const key of ["c", "b", "a"]) open(coord, `old-${key}`, key);
	expect(openIds(before)).toEqual(["old-a", "old-b", "old-c"]);
	const session = makeSession(restoreBase("1", toPersistedSession(before)));
	return {
		session,
		coord: new PrPreviewCoordinator(new Map([["1", session]]), vi.fn()),
	};
}

describe("reopening previews after a daemon restart", () => {
	it("puts each reopened preview back in its original position, whatever order they arrive in", () => {
		const { session, coord } = restartedSession();

		for (const key of ["b", "c", "a"]) open(coord, `new-${key}`, key);

		expect(openIds(session)).toEqual(["new-a", "new-b", "new-c"]);
		expect(session.restoredPreviewRanks).toBeUndefined();
	});

	it("keeps a preview opened since the restart newest", () => {
		const { session, coord } = restartedSession();

		open(coord, "new-c", "c");
		open(coord, "fresh", "other");
		open(coord, "new-a", "a");

		expect(openIds(session)).toEqual(["fresh", "new-a", "new-c"]);
	});

	it("keeps a reopened preview's position when it is revised", () => {
		const { session, coord } = restartedSession();
		open(coord, "new-c", "c");
		open(coord, "new-a", "a");

		open(coord, "revised-c", "c");
		open(coord, "new-b", "b");

		expect(openIds(session)).toEqual(["new-a", "new-b", "revised-c"]);
	});

	it("keeps the positions of previews not yet reopened across a second restart", () => {
		const { session, coord } = restartedSession();
		open(coord, "new-c", "c");

		const again = makeSession(restoreBase("1", toPersistedSession(session)));
		const coordAgain = new PrPreviewCoordinator(
			new Map([["1", again]]),
			vi.fn(),
		);
		for (const key of ["c", "b", "a"]) open(coordAgain, `again-${key}`, key);

		expect(openIds(again)).toEqual(["again-a", "again-b", "again-c"]);
	});

	it("only ranks previews whose deferred command is re-run", () => {
		const before = makeSession({
			id: "1",
			deferredCommands: [command("b"), { ...command("a"), approved: true }],
		});
		const coord = new PrPreviewCoordinator(new Map([["1", before]]), vi.fn());
		open(coord, "old-b", "b");
		open(coord, "old-x", "x");

		const restored = restoreBase("1", toPersistedSession(before));

		expect(restored.restoredPreviewRanks).toEqual({ b: 1 });
	});

	it("restores open shows in place among the reopened previews", () => {
		const before = makeSession({
			id: "1",
			deferredCommands: [command("b"), command("a")],
		});
		const coord = new PrPreviewCoordinator(new Map([["1", before]]), vi.fn());
		open(coord, "old-b", "b");
		show(coord, "show-1");
		open(coord, "old-a", "a");
		show(coord, "show-2");

		const session = makeSession(restoreBase("1", toPersistedSession(before)));
		expect(openIds(session)).toEqual(["show-2", "show-1"]);
		const after = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		for (const key of ["b", "a"]) open(after, `new-${key}`, key);

		expect(openIds(session)).toEqual(["show-2", "new-a", "show-1", "new-b"]);
	});

	it("replaces a restored show with the same title, keeping its position", () => {
		const before = makeSession({
			id: "1",
			deferredCommands: [command("b"), command("a")],
		});
		const coord = new PrPreviewCoordinator(new Map([["1", before]]), vi.fn());
		open(coord, "old-b", "b");
		show(coord, "show-1", "My prompt");
		open(coord, "old-a", "a");

		const session = makeSession(restoreBase("1", toPersistedSession(before)));
		const after = new PrPreviewCoordinator(new Map([["1", session]]), vi.fn());
		show(after, "show-2", "My prompt");
		for (const key of ["b", "a"]) open(after, `new-${key}`, key);

		expect(openIds(session)).toEqual(["new-a", "show-2", "new-b"]);
	});

	it("reads the legacy decision-only order", () => {
		const restored = restoreBase("1", {
			...toPersistedSession(
				makeSession({ id: "1", deferredCommands: [command("b")] }),
			),
			openPreviewKeys: ["a", "b"],
		});

		expect(restored.restoredPreviewRanks).toEqual({ b: 1 });
	});
});
