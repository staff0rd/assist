import { describe, expect, it, vi } from "vitest";
import type { HarnessKind } from "../../../../shared/harnesses";
import type { DrivenSessionContext } from "./DrivenSessionDriver";

const started = vi.hoisted(() => ({
	context: undefined as DrivenSessionContext | undefined,
}));

vi.mock("./startDrivenQuery", () => ({
	startDrivenQuery: (_driver: unknown, context: DrivenSessionContext) => {
		started.context = context;
	},
}));
vi.mock("./idleCompaction/drivenIdleCompaction", () => ({
	drivenIdleCompaction: () => undefined,
}));
vi.mock("./workflowQueryEnv", () => ({
	workflowQueryEnv: (base: Record<string, string>) => ({ ...base }),
}));
vi.mock("../spawnPty", () => ({ refuseMissingCwd: vi.fn() }));

import { spawnDrivenSession } from "./spawnDrivenSession";

function childEnvFor(harness: HarnessKind): Record<string, string> {
	spawnDrivenSession({ sessionId: "3", cwd: "/repo" }, {
		harness,
		start: vi.fn(),
	} as never);
	return started.context?.childEnv({ ASSIST_HARNESS: "claude" }) ?? {};
}

describe("spawnDrivenSession", () => {
	it.each(["claude-sdk", "codex-sdk"] as const)(
		"tells a %s session's child processes which harness they run on",
		(harness) => {
			expect(childEnvFor(harness).ASSIST_HARNESS).toBe(harness);
		},
	);
});
