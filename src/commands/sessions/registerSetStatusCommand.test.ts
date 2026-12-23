import { Command } from "commander";
import { afterEach, describe, expect, it, vi } from "vitest";

const setSessionStatus = vi.fn();
vi.mock("./setSessionStatus", () => ({
	setSessionStatus: (...args: unknown[]) => setSessionStatus(...args),
}));

import { registerSetStatusCommand } from "./registerSetStatusCommand";

async function run() {
	const log = vi.spyOn(console, "log").mockImplementation(() => {});
	const program = new Command();
	registerSetStatusCommand(program);
	await program.parseAsync(["set-status", "running", "--source", "prompt"], {
		from: "user",
	});
	return log;
}

describe("set-status", () => {
	afterEach(() => vi.restoreAllMocks());

	it("prints the daemon's context as UserPromptSubmit hook output", async () => {
		setSessionStatus.mockResolvedValue("Plan closed");

		expect(await run()).toHaveBeenCalledExactlyOnceWith(
			JSON.stringify({
				hookSpecificOutput: {
					hookEventName: "UserPromptSubmit",
					additionalContext: "Plan closed",
				},
			}),
		);
	});

	it("prints nothing without one", async () => {
		setSessionStatus.mockResolvedValue(undefined);

		expect(await run()).not.toHaveBeenCalled();
	});
});
