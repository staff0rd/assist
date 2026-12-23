/**
 * Firefox delays a WebSocket by up to 60s when earlier ones to the same server
 * failed, but never delays a fetch. Opening the link's socket only once this
 * succeeds keeps a restarting server from slowing down the reconnect.
 */
export async function serverAnswers(
	server: string,
	timeoutMs: number,
): Promise<boolean> {
	try {
		await fetch(`${server}/favicon-16.png`, {
			mode: "no-cors",
			cache: "no-store",
			signal: AbortSignal.timeout(timeoutMs),
		});
		return true;
	} catch {
		return false;
	}
}
