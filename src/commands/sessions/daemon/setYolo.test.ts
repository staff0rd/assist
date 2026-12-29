import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";
import type { SessionManager } from "./SessionManager";
import type { Session } from "./types";

const daemonLog = vi.fn();
vi.mock("./daemonLog", () => ({
	daemonLog: (line: string) => daemonLog(line),
}));

vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => false }));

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
	function run(enabled: boolean, session: Partial<Session> = {}) {
		const sessions = new Map([
			[
				"1",
				makeSession({
					id: "1",
					status: "waiting",
					pty: {} as Session["pty"],
					...session,
				}),
			],
		]);
		const manager = {
			links: { route: () => false },
			session: (id: string) => sessions.get(id),
			update: (mutate: (s: typeof sessions) => boolean) => mutate(sessions),
			prPreview: { answerYolo: vi.fn() },
			io: { typePrompt: vi.fn() },
		};
		sessionSettingHandlers["set-yolo"](
			{ send: vi.fn() },
			manager as unknown as SessionManager,
			{ sessionId: "1", enabled },
		);
		return {
			sessions,
			answerYolo: manager.prPreview.answerYolo,
			typePrompt: manager.io.typePrompt,
		};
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

	it("answers checks and tells the agent in Review to finish without asking when switched on", () => {
		const { answerYolo, typePrompt } = run(true, {
			reviewStarted: true,
			yolo: false,
		});
		expect(answerYolo).toHaveBeenCalledWith("1");
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith(
			"1",
			buildReviewYoloOnMessage(),
		);
	});

	it("sends nothing when switched on outside Review", () => {
		const { typePrompt } = run(true, { reviewStarted: false });
		expect(typePrompt).not.toHaveBeenCalled();
	});

	it("sends nothing when yolo is already on", () => {
		const { answerYolo, typePrompt } = run(true, {
			reviewStarted: true,
			yolo: true,
		});
		expect(answerYolo).toHaveBeenCalledWith("1");
		expect(typePrompt).not.toHaveBeenCalled();
	});

	it("tells the agent in Review to wait for the user when switched off", () => {
		const { answerYolo, typePrompt } = run(false, {
			reviewStarted: true,
			yolo: true,
		});
		expect(answerYolo).not.toHaveBeenCalled();
		expect(typePrompt).toHaveBeenCalledExactlyOnceWith(
			"1",
			buildReviewYoloOffMessage(),
		);
	});

	it("sends nothing when switched off outside Review", () => {
		const { typePrompt } = run(false, { reviewStarted: false, yolo: true });
		expect(typePrompt).not.toHaveBeenCalled();
	});

	it("sends nothing when yolo is already off", () => {
		const { typePrompt } = run(false, { reviewStarted: true, yolo: false });
		expect(typePrompt).not.toHaveBeenCalled();
	});
});
