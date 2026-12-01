import { describe, expect, it } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import { daemonRestartInterruption } from "./SessionInterruption";
import { toPersistedSession } from "./toPersistedSession";

function updateSession(overrides: Parameters<typeof makeSession>[0] = {}) {
	return makeSession({
		name: "assist update",
		commandType: "assist",
		assistArgs: ["update"],
		scrollback: "pulling…\r\nRestarting sessions daemon…\r\n",
		...overrides,
	});
}

describe("persisting an update session's output", () => {
	it("saves the output once shutdown marks the update interrupted", () => {
		const session = updateSession({ interrupted: daemonRestartInterruption() });

		expect(toPersistedSession(session).output).toBe(
			"pulling…\r\nRestarting sessions daemon…\r\n",
		);
	});

	it("keeps only a bounded tail", () => {
		const session = updateSession({
			interrupted: daemonRestartInterruption(),
			scrollback: `${"x".repeat(100 * 1024)}END`,
		});

		const output = toPersistedSession(session).output ?? "";

		expect(output.length).toBe(64 * 1024);
		expect(output.endsWith("END")).toBe(true);
	});

	it("skips the output while the update is still running", () => {
		expect(toPersistedSession(updateSession()).output).toBeUndefined();
	});

	it("skips the output of other interrupted sessions", () => {
		const session = makeSession({
			commandType: "claude",
			scrollback: "chat",
			interrupted: daemonRestartInterruption(),
		});

		expect(toPersistedSession(session).output).toBeUndefined();
	});
});
