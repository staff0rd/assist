import { deferredRunEnv } from "./deferredRunEnv";

/** Set by the daemon on its own run of a deferred command: the reference the agent was given for its preview. */
export const previewRefEnv = "ASSIST_PREVIEW_REF";

export function deferredPreviewRef(
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	return env[deferredRunEnv] === "1" ? env[previewRefEnv] : undefined;
}
