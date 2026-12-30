import { describe, expect, it } from "vitest";
import type { Session } from "./createSession";
import { inheritAutopilot } from "./inheritAutopilot";

const sessions: Record<string, Session> = {
	auto: { id: "auto", autopilot: "root" } as Session,
	handedBack: {
		id: "handedBack",
		autopilot: "root",
		yolo: false,
		yoloSwitchedOff: true,
	} as Session,
	startedOff: { id: "startedOff", autopilot: "root", yolo: false } as Session,
	plain: { id: "plain" } as Session,
};

describe("inheritAutopilot", () => {
	it("carries the parent's autopilot run to the child", () => {
		const d: Record<string, unknown> = { autopilotFrom: "auto" };
		inheritAutopilot(d, (id) => sessions[id]);
		expect(d).toEqual({ autopilot: "root" });
	});

	it.each([{}, { yolo: false }])(
		"carries the user's switch-off to the child given %j",
		(settings) => {
			const d = { autopilotFrom: "handedBack", ...settings };
			inheritAutopilot(d, (id) => sessions[id]);
			expect(d).toEqual({
				autopilot: "root",
				yolo: false,
				yoloSwitchedOff: true,
			});
		},
	);

	it("does not carry the switch-off to a child the user chose yolo for", () => {
		const d = { autopilotFrom: "handedBack", yolo: true };
		inheritAutopilot(d, (id) => sessions[id]);
		expect(d).toEqual({ autopilot: "root", yolo: true });
	});

	it("carries no switch-off from a session only started with yolo off", () => {
		const d = { autopilotFrom: "startedOff" };
		inheritAutopilot(d, (id) => sessions[id]);
		expect(d).toEqual({ autopilot: "root" });
	});

	it("leaves a child of an interactive session unmarked", () => {
		const d: Record<string, unknown> = { autopilotFrom: "plain" };
		inheritAutopilot(d, (id) => sessions[id]);
		expect(d).toEqual({});
	});
});
