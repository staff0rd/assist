import { describe, expect, it, vi } from "vitest";
import { makePty } from "../../../test/mothers/makePty";
import { makeSession } from "../../../test/mothers/makeSession";
import {
	bracketedPaste,
	SUBMIT,
} from "../shared/pasteAndSubmit/bracketedPaste";
import { createSdkRelay } from "./sdk/createSdkRelay";
import { createSdkSessionProcess } from "./sdk/createSdkSessionProcess";
import { sendHeldSdkMessages } from "./sendHeldSdkMessages";
import { startHeldSession } from "./startHeldSession";
import type { Session } from "./types";
import { writeToSession } from "./writeToSession";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function boundQuery() {
	const control = createSdkSessionProcess("1", new AbortController());
	const send = vi.fn();
	control.bind({ send, interrupt: vi.fn(), dequeue: vi.fn() });
	return { process: control.process, send };
}

function held(overrides: Partial<Session>) {
	const session = makeSession({
		id: "1",
		status: "running",
		pty: null,
		...overrides,
	});
	const sessions = new Map([["1", session]]);
	return {
		session,
		write: (data: string) => writeToSession(sessions, "1", data, vi.fn()),
		start: () =>
			startHeldSession(session, sessions, new Set(), vi.fn(), vi.fn()),
	};
}

describe("messages sent to an SDK session while its dependencies install", () => {
	it("sends them in order once the session starts", () => {
		const { process, send } = boundQuery();
		const { session, write, start } = held({
			drivenStart: true,
			pendingStart: () => process,
		});
		for (const text of ["one", "two\nlines"]) {
			write(bracketedPaste(text));
			write(SUBMIT);
		}
		expect(session.pendingPrompts).toEqual(["one", "two\nlines"]);

		start();
		expect(send.mock.calls).toEqual([["one"], ["two\nlines"]]);
		expect(session.pendingPrompts).toBeUndefined();
	});

	it("keeps them until a workflow's first query attaches", () => {
		const { handle } = createSdkRelay("session 1", false);
		const { session, write, start } = held({
			drivenStart: true,
			pendingStart: () => ({ ...makePty().pty, sdk: handle }),
		});
		write(bracketedPaste("one"));
		start();
		expect(session.pendingPrompts).toEqual(["one"]);

		const { process, send } = boundQuery();
		handle.attach?.(process, false);
		sendHeldSdkMessages(session);
		expect(send).toHaveBeenCalledWith("one");
		expect(session.pendingPrompts).toBeUndefined();
	});

	it("does not hold input for a terminal session", () => {
		const { session, write } = held({ pendingStart: () => makePty().pty });
		write(bracketedPaste("one"));
		expect(session.pendingPrompts).toBeUndefined();
	});
});
