import { deferredCommandEnv } from "./deferredCommandEnv";
import { isBrowserCommand } from "./isBrowserCommand";
import { newDeferredRef } from "./newDeferredRef";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { Session } from "./types";

const optionalString = (value: unknown) =>
	typeof value === "string" ? value : undefined;

export function requestedDeferredCommand(
	session: Session,
	argv: string[],
	d: Record<string, unknown>,
	env: Record<string, string>,
): PendingDeferredCommand {
	return {
		argv,
		previewKey: optionalString(d.previewKey),
		stdin: optionalString(d.stdin),
		cwd: String(d.cwd),
		env: deferredCommandEnv(env),
		title: optionalString(d.title),
		// why: a browser command's result is its own output, not a decision to tell apart
		ref: isBrowserCommand({ argv }) ? undefined : newDeferredRef(session),
	};
}
