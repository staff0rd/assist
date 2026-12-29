import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";
import type { Session } from "./types";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

import { announceReviewYolo } from "./announceReviewYolo";
import { flushDeferredResults } from "./flushDeferredResults";

function setup(session: Partial<Session> = {}) {
	const s = makeSession({
		id: "1",
		status: "running",
		reviewStarted: true,
		pty: {} as Session["pty"],
		...session,
	});
	const host = {
		session: (id: string) => (id === "1" ? s : undefined),
		update: vi.fn(),
		io: { typePrompt: vi.fn() },
	};
	const flip = (wasEnabled: boolean, enabled: boolean) =>
		announceReviewYolo(host, "1", wasEnabled, enabled);
	return { s, host, flip, typePrompt: host.io.typePrompt };
}

describe("announceReviewYolo delivery", () => {
	it("holds the switch-off message while the agent is busy and delivers it when idle", () => {
		const { s, host, flip, typePrompt } = setup();
		flip(true, false);
		expect(typePrompt).not.toHaveBeenCalled();
		s.status = "waiting";
		flushDeferredResults(s, host);
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith(
			"1",
			buildReviewYoloOffMessage(),
		);
	});

	it("does not type over an open permission prompt", () => {
		const { s, host, flip, typePrompt } = setup({
			status: "waiting",
			permissionActive: true,
		});
		flip(true, false);
		flushDeferredResults(s, host);
		expect(typePrompt).not.toHaveBeenCalled();
		s.permissionActive = false;
		flushDeferredResults(s, host);
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith(
			"1",
			buildReviewYoloOffMessage(),
		);
	});

	it.each([
		[[true, false, true], buildReviewYoloOnMessage()],
		[[false, true, false], buildReviewYoloOffMessage()],
	])("delivers only the latest setting after flips %j", (values, expected) => {
		const { s, host, flip, typePrompt } = setup();
		for (let i = 1; i < values.length; i++)
			flip(values[i - 1] as boolean, values[i] as boolean);
		s.status = "waiting";
		flushDeferredResults(s, host);
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith("1", expected);
	});

	it("keeps other queued results when a yolo message is superseded", () => {
		const { s, host, flip, typePrompt } = setup({
			pendingDeferredResults: ["other result"],
		});
		flip(false, true);
		flip(true, false);
		s.status = "waiting";
		flushDeferredResults(s, host);
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith(
			"1",
			`other result\n\n${buildReviewYoloOffMessage()}`,
		);
	});
});
