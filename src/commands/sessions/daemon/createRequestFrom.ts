import type { HarnessKind } from "../../../shared/harnesses";
import type { CreateSpawnRequest } from "./worktree/spawnInTree";

/** The session a `create` message asks for. */
export function createRequestFrom(
	d: Record<string, unknown>,
): CreateSpawnRequest {
	return {
		prompt: d.prompt as string | undefined,
		cwd: d.cwd as string | undefined,
		design: d.design === true,
		auto: d.auto === true,
		harness: d.harness as HarnessKind | undefined,
		model: typeof d.model === "string" && d.model ? d.model : undefined,
		inPlace: d.inPlace === true,
	};
}
