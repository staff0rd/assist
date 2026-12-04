import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { RestartResult } from "./restartManagedSession";

export type RewindResult = { ok: true } | { ok: false; reason: string };

export type RewindDeps = {
	fork: (
		conversationId: string,
		options: { dir?: string; upToMessageId: string },
	) => Promise<{ sessionId: string }>;
	bind: (session: Session, conversationId: string) => void;
	restart: (id: string) => RestartResult;
};

const fail = (session: Session, reason: string): RewindResult => {
	daemonLog(`session ${session.id} rewind failed: ${reason}`);
	return { ok: false, reason };
};

/* why: the forked transcript holds only the kept prefix, so binding the session
 * to it and resuming it (rather than resuming with resumeSessionAt, whose fork
 * is not written until the next prompt) shows the rewound transcript at once and
 * keeps the dropped messages out of every later plain resume. */
export async function rewindSession(
	session: Session,
	rewindTo: string,
	deps: RewindDeps,
): Promise<RewindResult> {
	if (session.harness !== "claude-sdk")
		return fail(session, "only Claude SDK sessions can delete messages");
	const previous = session.claudeSessionId;
	if (!previous) return fail(session, "no Claude conversation is bound yet");
	daemonLog(
		`session ${session.id} rewind requested: conversation ${previous} up to ${rewindTo}`,
	);
	let forked: string;
	try {
		forked = (
			await deps.fork(previous, { dir: session.cwd, upToMessageId: rewindTo })
		).sessionId;
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return fail(session, `couldn't fork the conversation: ${message}`);
	}
	deps.bind(session, forked);
	session.sdkQueued = undefined;
	session.sdkPending = undefined;
	const restarted = deps.restart(session.id);
	if (!restarted.ok) {
		deps.bind(session, previous);
		return fail(session, restarted.reason ?? "the session didn't restart");
	}
	daemonLog(
		`session ${session.id} rewound: conversation ${previous} forked to ${forked}`,
	);
	return { ok: true };
}
