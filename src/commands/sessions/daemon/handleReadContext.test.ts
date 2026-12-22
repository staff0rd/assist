import { describe, expect, it, vi } from "vitest";
import { makeContextBreakdown } from "../../../test/mothers/makeContextBreakdown";
import { makePty } from "../../../test/mothers/makePty";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionProcess } from "../../../shared/harnessAdapters/types";
import { handleReadContext } from "./handleReadContext";
import { createSdkRelay } from "./sdk/createSdkRelay";
import { createSdkSessionProcess } from "./sdk/createSdkSessionProcess";
import type { SessionManager } from "./SessionManager";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const breakdown = makeContextBreakdown();

function drivenQuery(readContext = async () => breakdown): SessionProcess {
	const control = createSdkSessionProcess("1", new AbortController());
	control.bind({
		send: vi.fn(),
		interrupt: vi.fn(),
		dequeue: vi.fn(() => true),
		readContext,
	});
	return control.process;
}

function workflow() {
	const relay = createSdkRelay("session 1", true);
	return { relay, pty: { ...makePty().pty, sdk: relay.handle } };
}

async function read(pty: SessionProcess | null) {
	const sent: Record<string, unknown>[] = [];
	const manager = {
		links: { route: () => false },
		session: () => makeSession({ id: "1", pty }),
	} as unknown as SessionManager;
	handleReadContext({ send: (data) => sent.push(JSON.parse(data)) }, manager, {
		sessionId: "1",
		requestId: "r1",
	});
	await vi.waitFor(() => expect(sent).toHaveLength(1));
	return sent[0];
}

const noQuery = {
	type: "context-breakdown",
	requestId: "r1",
	ok: false,
	reason: "no-query",
};
const success = {
	type: "context-breakdown",
	requestId: "r1",
	ok: true,
	breakdown,
};

describe("handleReadContext", () => {
	it("replies with a direct session's breakdown", async () => {
		expect(await read(drivenQuery())).toEqual(success);
	});

	it("reads a workflow session through its attached query", async () => {
		const { relay, pty } = workflow();
		relay.handle.attach?.(drivenQuery(), false);
		expect(await read(pty)).toEqual(success);
	});

	it("reports no query for a workflow between phases", async () => {
		expect(await read(workflow().pty)).toEqual(noQuery);
	});

	it("reports no query for a session with no process", async () => {
		expect(await read(null)).toEqual(noQuery);
	});

	it("reports no query for a query that has not started", async () => {
		const control = createSdkSessionProcess("1", new AbortController());
		expect(await read(control.process)).toEqual(noQuery);
	});

	it("reports a failed read", async () => {
		const failing = drivenQuery(async () => {
			throw new Error("closed");
		});
		expect(await read(failing)).toEqual({ ...noQuery, reason: "read-failed" });
	});
});
