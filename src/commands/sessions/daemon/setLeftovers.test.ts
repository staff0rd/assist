import { describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { sessionSettingHandlers } from "./sessionSettingHandlers";
import type { SessionManager } from "./SessionManager";
import { toSessionInfo } from "./toSessionInfo";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

function managerWith(session: ReturnType<typeof makeSession>) {
	const sessions = new Map([[session.id, session]]);
	const notify = vi.fn();
	const m = {
		links: { route: () => false },
		update: (mutate: (s: typeof sessions) => boolean) => {
			if (mutate(sessions)) notify();
		},
	} as unknown as SessionManager;
	return { m, notify };
}

describe("set-leftovers", () => {
	it("records the leftovers on the session and broadcasts them", () => {
		const s = makeSession({ status: "waiting" });
		const { m, notify } = managerWith(s);

		sessionSettingHandlers["set-leftovers"]({} as never, m, {
			sessionId: s.id,
			leftovers: ["commit retro.md", 3, "post to Slack?"],
		});

		expect(s.leftovers).toEqual(["commit retro.md", "post to Slack?"]);
		expect(notify).toHaveBeenCalledOnce();
		expect(toSessionInfo(s).leftovers).toEqual([
			"commit retro.md",
			"post to Slack?",
		]);
	});
});

describe("set-leftovers after a wrap-up", () => {
	it("ends the session's wrap-up", () => {
		const s = makeSession({
			status: "waiting",
			pendingWrapUp: { stage: "sent", prompt: "/wrap-up" },
		});
		const { m } = managerWith(s);

		sessionSettingHandlers["set-leftovers"]({} as never, m, {
			sessionId: s.id,
			leftovers: ["commit retro.md"],
		});

		expect(toSessionInfo(s).wrapUp).toBeUndefined();
	});
});
