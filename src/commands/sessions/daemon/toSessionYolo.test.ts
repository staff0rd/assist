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

	it("skips sessions without a Yolo toggle", () => {
		expect(toSessionYolo(session(["backlog", "list"], true))).toBeUndefined();
		expect(yoloEnabled).not.toHaveBeenCalled();
	});
});
