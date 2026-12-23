import type { SpawnResult } from "./replyCreated";
import type { SessionManager } from "./SessionManager";
import type { AddAgentRequest } from "./worktree/spawnIntoStream";

export function joinStream(
	m: SessionManager,
	targetId: string,
	request: AddAgentRequest,
): SpawnResult {
	const joined = m.addAgent(targetId, request);
	if ("sessionId" in joined) return joined.sessionId;
	return { error: `Can't add an agent: ${joined.reason}.` };
}
