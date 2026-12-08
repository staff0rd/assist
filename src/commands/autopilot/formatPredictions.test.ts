import { describe, expect, it } from "vitest";
import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";
import { formatAutopilotStatus } from "./formatAutopilotStatus";
import { formatPredictions } from "./formatPredictions";

const time = (iso: string) => iso.slice(11, 16);
const command = "pnpm predictions";

const status: AutopilotStatus = {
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
};

describe("formatPredictions", () => {
	it("shows nothing when predictionsCommand is unset", () => {
		expect(formatPredictions(undefined, time)).toEqual([]);
		expect(formatAutopilotStatus(status).join("\n")).not.toContain(
			"Predictions",
		);
	});

	it("shows the last poll time and each prediction's status", () => {
		const lines = formatAutopilotStatus({
			...status,
			predictions: {
				command,
				polledAt: "2026-12-07T10:05:00.000Z",
				statuses: { p1: "pending", p2: "pass" },
			},
		});
		expect(lines.slice(-3)).toEqual([
			expect.stringMatching(/^ {2}Predictions: pnpm predictions · polled /),
			"    p1: pending",
			"    p2: pass",
		]);
	});

	it("raises the poll error as an alert beside the last good statuses", () => {
		expect(
			formatPredictions(
				{
					command,
					polledAt: "2026-12-07T10:10:00.000Z",
					statuses: { p1: "pending" },
					error: {
						at: "2026-12-07T10:10:00.000Z",
						reason: "output is not valid JSON",
					},
				},
				time,
			),
		).toEqual([
			"  Predictions: pnpm predictions · polled 10:10",
			"    Alert: 10:10 · output is not valid JSON",
			"    p1: pending",
		]);
	});

	it("says when the command has not been polled or reports nothing", () => {
		expect(formatPredictions({ command, statuses: {} }, time)).toEqual([
			"  Predictions: pnpm predictions · not polled yet",
		]);
		expect(
			formatPredictions(
				{ command, polledAt: "2026-12-07T10:05:00.000Z", statuses: {} },
				time,
			),
		).toEqual([
			"  Predictions: pnpm predictions · polled 10:05",
			"    none reported",
		]);
	});
});
