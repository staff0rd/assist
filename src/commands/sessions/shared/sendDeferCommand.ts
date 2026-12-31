import { requestDaemonReply } from "../daemon/requestDaemonReply";
import { deferredRunEnv } from "./deferredRunEnv";
import { defersPreviewWait } from "./defersPreviewWait";

type DeferReply = {
	accepted?: boolean;
	pendingPreview?: string;
	runningCommand?: string;
	runningPreview?: string;
	ref?: string;
	replacedPreview?: string;
};

/** Asks the daemon to run this command in place of this process; undefined when it can't be asked. */
export async function sendDeferCommand({
	previewKey,
	title,
	stdin,
	env,
}: {
	previewKey?: string;
	title?: string;
	stdin?: string;
	env?: Record<string, string>;
}): Promise<DeferReply | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId || !defersPreviewWait() || process.env[deferredRunEnv] === "1")
		return undefined;
	return requestDaemonReply<DeferReply>(
		{
			type: "defer-command",
			sessionId,
			argv: process.argv.slice(2),
			previewKey,
			title,
			stdin,
			cwd: process.cwd(),
			env: { ...process.env, ...env },
		},
		"defer-command-result",
	);
}
