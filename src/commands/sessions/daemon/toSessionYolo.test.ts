import { beforeEach, describe, expect, it, vi } from "vitest";

const yoloEnabled = vi.fn();

vi.mock("./yoloEnabled", () => ({
	yoloEnabled: (cwd: string | undefined) => yoloEnabled(cwd),
}));

import type { Session } from "./createSession";
import { toSessionYolo } from "./toSessionYolo";

function session(assistArgs: string[], yolo?: boolean): Session {
	return { commandType: "assist", assistArgs, cwd: "/r", yolo } as Session;
}

function prompt(fields: Partial<Session>): Session {
	return { commandType: "claude", cwd: "/r", ...fields } as Session;
}

beforeEach(() => {
	yoloEnabled.mockReset();
	yoloEnabled.mockReturnValue(false);
});

describe("toSessionYolo", () => {
	it("reports a backlog run's inherited yolo", () => {
		expect(toSessionYolo(session(["backlog", "run", "a1"], true))).toBe(true);
	});

	it("reports a backlog run switched off as not yolo, despite yolo config", () => {
		yoloEnabled.mockReturnValue(true);
		expect(toSessionYolo(session(["backlog", "run", "a1"], false))).toBe(false);
	});

	it("falls back to yolo config for a run-phase session without a flag", () => {
		yoloEnabled.mockReturnValue(true);
		expect(toSessionYolo(session(["backlog", "run-phase", "a1"]))).toBe(true);
	});

	it("keeps reporting draft sessions", () => {
		expect(toSessionYolo(session(["draft"], true))).toBe(true);
	});

	it("reports a plain prompt session's yolo flag", () => {
		expect(toSessionYolo(prompt({ initialPrompt: "fix it", yolo: true }))).toBe(
			true,
		);
	});

	it("falls back to yolo config for a prompt session without a flag", () => {
		yoloEnabled.mockReturnValue(true);
		expect(toSessionYolo(prompt({ initialPrompt: "fix it" }))).toBe(true);
		expect(toSessionYolo(prompt({}))).toBe(true);
	});

	it("skips design sessions and slash-command prompt sessions", () => {
		expect(toSessionYolo(prompt({ design: true, yolo: true }))).toBeUndefined();
		expect(
			toSessionYolo(prompt({ initialPrompt: "/draft x", yolo: true })),
		).toBeUndefined();
		expect(yoloEnabled).not.toHaveBeenCalled();
	});

	it.each([
		[undefined, true],
		[true, true],
		[false, false],
	])(
		"reports an autopilot session with yolo %s as %s, whatever the config says",
		(yolo, shown) => {
			for (const config of [true, false]) {
				yoloEnabled.mockReturnValue(config);
				for (const base of [
					session(["backlog", "run", "a1"], yolo),
					session(["next"], yolo),
					prompt({ initialPrompt: "fix it", yolo }),
				])
					expect(toSessionYolo({ ...base, autopilot: "root" })).toBe(shown);
			}
		},
	);

	it("skips sessions without a Yolo toggle", () => {
		expect(toSessionYolo(session(["backlog", "list"], true))).toBeUndefined();
		expect(yoloEnabled).not.toHaveBeenCalled();
	});
});
