import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { applySetStatus } from "./applySetStatus";
import type { SessionStatus } from "./createSession";
import { createSdkSessionProcess } from "./sdk/createSdkSessionProcess";
import { createSdkTurnTracker } from "./sdk/createSdkTurnTracker";
import { setStatus } from "./setStatus";
import { wireSdkEvents } from "./wireSdkEvents";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function resumedSdkSession(status: SessionStatus) {
	const control = createSdkSessionProcess("18", new AbortController());
	const push = vi.fn();
	const turn = createSdkTurnTracker("session 18", control, push);
	const request = vi.fn(() => Promise.resolve());
	control.bind({
		send: turn.send,
		dequeue: turn.dequeue,
		interrupt: () => turn.interrupt(request),
	});
	const session = makeSession({ id: "18", status, pty: control.process });
	const onStatusChange = vi.fn(setStatus);
	wireSdkEvents(session, onStatusChange);
	return {
		session,
		turn,
		push,
		request,
		hook: (status: SessionStatus, source: string) =>
			applySetStatus(
				new Map([[session.id, session]]),
				session.id,
				status,
				source,
				onStatusChange,
			),
		stop: () => control.process.sdk?.interrupt(),
	};
}

describe("Stop on a resumed SDK session", () => {
	it("settles a session displayed as Working with no internal turn into waiting", () => {
		const { session, request, stop } = resumedSdkSession("running");
		stop();
		expect(request).not.toHaveBeenCalled();
		expect(session.status).toBe("waiting");
	});

	it("interrupts an active turn and settles into waiting when it ends", () => {
		const { session, turn, request, stop } = resumedSdkSession("waiting");
		turn.setStatus("running");
		expect(session.status).toBe("running");
		stop();
		expect(request).toHaveBeenCalledTimes(1);
		expect(session.sdkInterrupting).toBe(true);
		turn.setStatus("waiting");
		expect(session.status).toBe("waiting");
		expect(session.sdkInterrupting).toBeUndefined();
	});
});

describe("a permission report during an SDK session's turn", () => {
	it("stays running until Stop ends the turn, then sends the queued message", () => {
		const { session, turn, push, request, hook, stop } =
			resumedSdkSession("waiting");
		turn.send("Plex say server not available");
		hook("running", "pretool");
		hook("waiting", "permission");
		turn.send("any luck?");

		expect(session.status).toBe("running");
		expect(session.permissionActive).toBeFalsy();
		expect(session.turnCompleted).toBeFalsy();
		expect(session.sdkQueued).toEqual(["any luck?"]);
		expect(push).toHaveBeenCalledTimes(1);

		stop();
		expect(request).toHaveBeenCalledTimes(1);
		expect(session.status).toBe("running");
		expect(push).toHaveBeenCalledTimes(1);

		turn.setStatus("waiting");
		expect(push).toHaveBeenLastCalledWith("any luck?");
		expect(session.status).toBe("running");

		turn.setStatus("waiting");
		expect(session.status).toBe("waiting");
		expect(session.turnCompleted).toBe(true);
	});
});
