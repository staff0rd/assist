import { spawn } from "node:child_process";
import { expect, it, vi } from "vitest";
import type { DrivenSessionContext } from "../DrivenSessionDriver";
import { spawnSdkChild } from "./spawnSdkChild";

vi.mock("node:child_process", () => ({ spawn: vi.fn() }));
vi.mock("../../daemonLog", () => ({ daemonLog: vi.fn() }));

it("labels the claude it starts as assist over the SDK's own label", () => {
	vi.mocked(spawn).mockReturnValue({
		pid: 1,
		on: vi.fn(),
		stderr: { setEncoding: vi.fn(), on: vi.fn() },
	} as never);

	spawnSdkChild(
		{
			command: "claude",
			args: [],
			env: { CLAUDE_CODE_ENTRYPOINT: "sdk-ts", KEEP: "1" },
			signal: new AbortController().signal,
		},
		{
			label: "session 1",
			childEnv: (base) => base as Record<string, string>,
		} as DrivenSessionContext,
		vi.fn(),
	);

	expect(vi.mocked(spawn).mock.lastCall?.[2]?.env).toEqual({
		CLAUDE_CODE_ENTRYPOINT: "assist",
		KEEP: "1",
	});
});
