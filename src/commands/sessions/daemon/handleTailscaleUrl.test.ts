import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { handleTailscaleUrl } from "./handleTailscaleUrl";
import type { SessionManager } from "./SessionManager";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const url = "http://pc.ts.net:4173";

function report(session: Session | undefined, reported: unknown = url) {
	const update = vi.fn((mutate: () => boolean) => mutate());
	handleTailscaleUrl(
		{ send: vi.fn() },
		{ session: () => session, update } as unknown as SessionManager,
		{ sessionId: "1", url: reported },
	);
	return update;
}

describe("handleTailscaleUrl", () => {
	it("records the address on the run session", () => {
		const session = makeSession({ commandType: "run" });
		expect(report(session)).toHaveBeenCalledOnce();
		expect(session.serverTailscaleUrl).toBe(url);
	});

	it.each([
		["an agent session", makeSession({ commandType: "claude" }), url],
		[
			"a process being replaced",
			makeSession({ commandType: "run", pendingRestart: () => {} }),
			url,
		],
		[
			"a non-web address",
			makeSession({ commandType: "run" }),
			"file:///etc/hosts",
		],
		["an unknown session", undefined, url],
	])("ignores a report for %s", (_label, session, reported) => {
		expect(report(session, reported)).not.toHaveBeenCalled();
		expect(session?.serverTailscaleUrl).toBeUndefined();
	});
});
