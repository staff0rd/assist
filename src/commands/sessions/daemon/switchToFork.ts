import type { Session } from "./createSession";
import type { RestartResult } from "./restartManagedSession";

export type ForkSwitchDeps = {
	bind: (session: Session, conversationId: string) => void;
	resumable: (session: Session) => string | undefined;
	restart: (id: string) => RestartResult;
};

export function switchToFork(
	session: Session,
	conversations: { previous: string; forked: string },
	deps: ForkSwitchDeps,
): string | undefined {
	const { previous, forked } = conversations;
	deps.bind(session, forked);
	if (deps.resumable(session) !== forked) {
		deps.bind(session, previous);
		return `the forked conversation ${forked} isn't resumable`;
	}
	session.sdkQueued = undefined;
	session.sdkPending = undefined;
	const restarted = deps.restart(session.id);
	if (restarted.ok) return undefined;
	deps.bind(session, previous);
	return restarted.reason ?? "the session didn't restart";
}
