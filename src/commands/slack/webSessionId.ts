export function webSessionId(): string | undefined {
	return process.env.ASSIST_SESSION === "1"
		? process.env.ASSIST_SESSION_ID || undefined
		: undefined;
}
