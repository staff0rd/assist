import { expect, it, vi } from "vitest";
import type { SdkSessionEvent } from "../../../../shared/harnessAdapters/types";
import { createWorkflowRelay } from "./createWorkflowRelay";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

it("publishes the command as soon as the session subscribes", () => {
	const { relay, output } = createWorkflowRelay(
		"claude",
		"session 1",
		"assist backlog run a1",
	);
	const events: SdkSessionEvent[] = [];
	relay.handle.onEvent((event) => events.push(event));
	expect(events).toEqual([
		{
			kind: "workflow",
			workflow: {
				command: "assist backlog run a1",
				startedAt: expect.any(Number),
				lines: [],
			},
		},
	]);
	output.end();
	expect(events.at(-1)).toEqual({ kind: "workflow", workflow: null });
});
