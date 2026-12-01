import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionManager } from "./SessionManager";

const daemonLog = vi.fn();
vi.mock("./daemonLog", () => ({
	daemonLog: (line: string) => daemonLog(line),
}));

import { sessionSettingHandlers } from "./sessionSettingHandlers";
import { toPersistedSession } from "./toPersistedSession";
import { setYolo } from "./setYolo";

beforeEach(() => vi.clearAllMocks());

describe("setYolo", () => {
	it.each([true, false])("records and logs yolo %s", (enabled) => {
		const sessions = new Map([["1", makeSession({ id: "1" })]]);
		expect(setYolo(sessions, "1", enabled)).toBe(true);
		expect(sessions.get("1")?.yolo).toBe(enabled);
		expect(daemonLog).toHaveBeenCalledWith(
			`session 1 yolo ${enabled ? "on" : "off"}`,
		);
	});

	it("persists an explicit off so it survives a restart", () => {
		const sessions = new Map([["1", makeSession({ id: "1", yolo: true })]]);
		setYolo(sessions, "1", false);
		const session = sessions.get("1");
		expect(session && toPersistedSession(session).yolo).toBe(false);
	});

	it("ignores an unknown session", () => {
		expect(setYolo(new Map(), "9", true)).toBe(false);
	});
});

describe("set-yolo handler", () => {
	function run(enabled: boolean) {
		const sessions = new Map([["1", makeSession({ id: "1" })]]);
		const manager = {
			links: { route: () => false },
			update: (mutate: (s: typeof sessions) => boolean) => mutate(sessions),
			prPreview: { answerYolo: vi.fn() },
		};
		sessionSettingHandlers["set-yolo"](
			{ send: vi.fn() },
			manager as unknown as SessionManager,
			{ sessionId: "1", enabled },
		);
		return { sessions, answerYolo: manager.prPreview.answerYolo };
	}

	it("answers a pending preview when switched on", () => {
		const { sessions, answerYolo } = run(true);
		expect(sessions.get("1")?.yolo).toBe(true);
		expect(answerYolo).toHaveBeenCalledWith("1");
	});

	it("leaves a pending preview alone when switched off", () => {
		const { sessions, answerYolo } = run(false);
		expect(sessions.get("1")?.yolo).toBe(false);
		expect(answerYolo).not.toHaveBeenCalled();
	});
});
