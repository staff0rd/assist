import type { SessionClient } from "./broadcast";
import { clearSlackSession } from "../../slack/clearSlackSession";
import { registerSpawnedSession } from "./registerSpawnedSession";
import { sessionLimits } from "./sessionLimits";
import type { OnStatusChange, Session, SpawnSession } from "./types";

export type SessionSpawner = {
	spawn: SpawnSession;
	recoveryCard: SpawnSession;
};

export function makeSessionSpawner(
	sessions: Map<string, Session>,
	clients: Set<SessionClient>,
	counter: { next: number },
	onStatusChange: () => OnStatusChange,
	notify: () => void,
): SessionSpawner {
	const register =
		(allocateId: () => string): SpawnSession =>
		(create, context) => {
			const id = allocateId();
			// why: ids restart at 1 with the daemon, so an earlier session's Slack approvals may sit under this id
			clearSlackSession(id);
			return registerSpawnedSession(
				create(id),
				sessions,
				clients,
				onStatusChange(),
				notify,
				context,
			);
		};
	return {
		spawn: register(() => sessionLimits.nextId(sessions.size, counter)),
		recoveryCard: register(() => sessionLimits.recoveryCardId(counter)),
	};
}
