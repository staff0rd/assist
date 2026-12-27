import type { ShowPromptResult } from "../sessions/shared/ShowPromptResult";

const TIMEOUT_MS = 12_000;

/** Asks the web server to do something with an open Firefox prompt. */
export async function postToPrompt(
	server: string,
	path: string,
	body: { id: string; answer?: string },
): Promise<ShowPromptResult> {
	try {
		const response = await fetch(`${server}${path}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (response.ok) return { ok: true };
		const { error } = (await response.json().catch(() => ({}))) as {
			error?: string;
		};
		return {
			ok: false,
			reason: error ?? `the web server returned ${response.status}`,
		};
	} catch (error) {
		return {
			ok: false,
			reason: error instanceof Error ? error.message : String(error),
		};
	}
}
