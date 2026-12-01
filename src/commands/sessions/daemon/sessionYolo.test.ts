import { beforeEach, describe, expect, it, vi } from "vitest";

const yoloEnabled = vi.fn();
vi.mock("./yoloEnabled", () => ({
	yoloEnabled: (cwd: string | undefined) => yoloEnabled(cwd),
}));

import { sessionYolo } from "./sessionYolo";

beforeEach(() => yoloEnabled.mockReset());

describe("sessionYolo", () => {
	it.each([true, false])(
		"follows sessions.yolo (%s) when the session has no flag",
		(config) => {
			yoloEnabled.mockReturnValue(config);
			expect(sessionYolo({ cwd: "/r" })).toBe(config);
			expect(yoloEnabled).toHaveBeenCalledWith("/r");
		},
	);

	it("lets a session flag of true override sessions.yolo off", () => {
		yoloEnabled.mockReturnValue(false);
		expect(sessionYolo({ yolo: true, cwd: "/r" })).toBe(true);
	});

	it("lets a session flag of false override sessions.yolo on", () => {
		yoloEnabled.mockReturnValue(true);
		expect(sessionYolo({ yolo: false, cwd: "/r" })).toBe(false);
	});
});
