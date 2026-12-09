import { beforeEach, describe, expect, it, vi } from "vitest";
import { daemonLog } from "./daemonLog";
import { handleSessionLive } from "./handleSessionLive";
import type { SessionManager } from "./SessionManager";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const daemonLogMock = daemonLog as unknown as ReturnType<typeof vi.fn>;

function check(session: object | undefined, askCheck = true) {
	const client = { send: vi.fn() };
	const manager = { session: () => session } as unknown as SessionManager;
	handleSessionLive(client as never, manager, {
		sessionId: "40",
		askCheck,
	});
	return JSON.parse(client.send.mock.calls[0][0]);
}

describe("handleCheckSession", () => {
	beforeEach(() => daemonLogMock.mockClear());

	it("replies not live for an unknown session", () => {
		expect(check(undefined)).toEqual({ type: "session-live", live: false });
	});

	it("replies with the backlog phase and logs the refusal outside Review", () => {
		const reply = check({
			activity: {
				kind: "backlog",
				itemId: 2211,
				phase: 1,
				phaseName: "Plan",
				totalPhases: 3,
				startedAt: 1,
			},
		});

		expect(reply).toEqual({
			type: "session-live",
			live: true,
			backlogPhase: {
				itemId: 2211,
				phase: 1,
				phaseName: "Plan",
				totalPhases: 3,
			},
		});
		expect(daemonLogMock).toHaveBeenCalledWith(
			expect.stringMatching(
				/session-live: refused ask-check id=40 item=a2211 phase=1\/3 \(Plan\)/,
			),
		);
	});

	it("does not log a refusal on the Review phase", () => {
		check({
			activity: {
				kind: "backlog",
				itemId: 2211,
				phase: 3,
				phaseName: "Review",
				totalPhases: 3,
				startedAt: 1,
			},
		});

		expect(daemonLogMock).not.toHaveBeenCalled();
	});

	it("does not log a refusal when the request is not from ask-check", () => {
		check(
			{
				activity: {
					kind: "backlog",
					itemId: 2211,
					phase: 1,
					totalPhases: 3,
					startedAt: 1,
				},
			},
			false,
		);

		expect(daemonLogMock).not.toHaveBeenCalled();
	});

	it("replies with no backlog phase for a non-backlog session", () => {
		expect(
			check({ activity: { kind: "command", name: "draft", startedAt: 1 } }),
		).toEqual({ type: "session-live", live: true });
	});
});
