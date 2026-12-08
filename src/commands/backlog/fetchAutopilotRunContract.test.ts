import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatLocalTime } from "../../shared/formatLocalTime";
import { requestDaemonReply } from "../sessions/daemon/requestDaemonReply";
import { fetchAutopilotRunContract } from "./fetchAutopilotRunContract";

vi.unmock("./fetchAutopilotRunContract");
vi.mock("../sessions/daemon/requestDaemonReply", () => ({
	requestDaemonReply: vi.fn(),
}));

const reply = vi.mocked(requestDaemonReply);

describe("fetchAutopilotRunContract", () => {
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "15");
		reply.mockReset();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("gives an autopilot run session the contract with the next tick time", async () => {
		reply.mockResolvedValue({
			autopilot: true,
			nextTickAt: "2026-11-24T19:55:56.000Z",
		});
		const contract = await fetchAutopilotRunContract(1921);
		expect(reply).toHaveBeenCalledWith(
			{ type: "autopilot-session", sessionId: "15" },
			"autopilot-session",
		);
		const local = formatLocalTime("2026-11-24T19:55:56.000Z");
		expect(contract).toContain(`The next tick runs at ${local}.`);
		expect(contract).toContain(
			`- A check that can't be made before ${local} belongs to that tick`,
		);
		expect(contract).not.toContain("2026-11-24T19:55:56.000Z");
		expect(contract).toContain("Write <time> in local time");
		expect(contract).toContain("assist backlog comment a1921");
		expect(contract).toContain(
			"Handing a check to the tick counts as the user's instruction to complete",
		);
	});

	it("names prediction ids instead of Check at when predictionsCommand is set", async () => {
		reply.mockResolvedValue({
			autopilot: true,
			nextTickAt: "2026-11-24T19:55:56.000Z",
			predictions: { command: "pnpm predictions", ids: ["p1", "p2"] },
		});
		const contract = await fetchAutopilotRunContract(1921);
		expect(contract).toContain("The daemon polls `pnpm predictions`");
		expect(contract).toContain("It reports: p1, p2.");
		expect(contract).toContain(
			'assist backlog comment a1921 "Prediction <id>: <the expected result>"',
		);
		expect(contract).not.toContain('"Check at <time>');
	});

	it("tells the run to add a prediction when the command reports none", async () => {
		reply.mockResolvedValue({
			autopilot: true,
			nextTickAt: "2026-11-24T19:55:56.000Z",
			predictions: { command: "pnpm predictions", ids: [] },
		});
		const contract = await fetchAutopilotRunContract(1921);
		expect(contract).toContain("It reports no predictions yet.");
		expect(contract).toContain(
			"If no prediction settles it, add one to what `pnpm predictions` reports.",
		);
	});

	it("leaves a session outside autopilot unchanged", async () => {
		reply.mockResolvedValue({ autopilot: false });
		expect(await fetchAutopilotRunContract(1921)).toBeUndefined();
	});

	it("does not ask the daemon outside an assist session", async () => {
		vi.stubEnv("ASSIST_SESSION", "");
		expect(await fetchAutopilotRunContract(1921)).toBeUndefined();
		expect(reply).not.toHaveBeenCalled();
	});
});
