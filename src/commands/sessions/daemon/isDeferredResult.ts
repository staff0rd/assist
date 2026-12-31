/** Whether a message queued for the agent is a deferred command's result, as `formatDeferredResult` writes it. */
export const isDeferredResult = (text: string): boolean =>
	/^`assist [^`]+` finished with exit code \d+/.test(text);
