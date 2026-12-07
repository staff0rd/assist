import { describe, expect, it } from "vitest";
import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";
import { describeTick, tickParts } from "./describeTick";
import { formatAutopilotStatus } from "./formatAutopilotStatus";
import { labelText } from "./usageLimitParts";
import { nextTickParts } from "./nextTickParts";

const time = (iso: string) => iso.slice(11, 16);
const resumesAt = "2026-12-07T15:40:00.000Z";

const status = (over: Partial<AutopilotStatus> = {}): AutopilotStatus => ({
	cwd: "/repo",
	prompt: "/autopilot",
	intervalMinutes: 60,
	node: "mac",
	localNode: "mac",
	scheduledHere: true,
	paused: false,
	failure: null,
	running: null,
	nextTickAt: "2026-12-07T11:25:00.000Z",
	usageHold: null,
	followUp: null,
	lastTick: null,
	runs: [],
	items: [],
	...over,
});

describe("usage hold labels", () => {
	it("shows the estimated resume and colours the window by level", () => {
		const parts = nextTickParts(
			status({
				nextTickAt: resumesAt,
				usageHold: {
					windows: [{ window: "seven_day", level: "warn" }],
					resumesAt,
				},
			}),
			time,
		);
		expect(labelText(parts)).toBe("~15:40 (7d limit)");
		expect(parts.filter((p) => p.level)).toEqual([
			{ text: "7d", level: "warn" },
		]);
	});

	it("names a non-Claude harness and every blocking window", () => {
		const parts = nextTickParts(
			status({
				nextTickAt: resumesAt,
				usageHold: {
					windows: [
						{ window: "five_hour", level: "over" },
						{ window: "seven_day", level: "warn" },
					],
					harness: "codex",
					resumesAt,
				},
			}),
			time,
		);
		expect(labelText(parts)).toBe("~15:40 (5h, 7d codex limit)");
	});

	it("describes a held last tick", () => {
		const tick = {
			at: "2026-12-07T00:30:00.000Z",
			outcome: "skipped" as const,
			reason: "usage 7d warn",
			blockedBy: "usage" as const,
			usage: {
				windows: [{ window: "seven_day" as const, level: "warn" as const }],
			},
		};
		expect(describeTick(tick, time)).toBe("00:30 · held (7d limit)");
		expect(tickParts(tick, time).find((p) => p.level)?.level).toBe("warn");
	});

	it("renders ticks as before without a hold", () => {
		expect(labelText(nextTickParts(status(), time))).toBe("11:25");
		expect(
			describeTick(
				{
					at: "2026-12-07T00:30:00.000Z",
					outcome: "launched",
					sessionId: "s1",
				},
				time,
			),
		).toBe("00:30 · launched, s1");
	});

	it("prints the hold in the CLI status", () => {
		const lines = formatAutopilotStatus(
			status({
				nextTickAt: resumesAt,
				usageHold: {
					windows: [{ window: "five_hour", level: "over" }],
					harness: "codex",
					resumesAt,
				},
			}),
		);
		expect(lines.find((l) => l.includes("Next tick"))).toMatch(
			/^ {2}Next tick: ~.+ \(5h codex limit\)$/,
		);
	});
});
