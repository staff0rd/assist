import { RAISE_PROMPT_PATH } from "../extension/browserLink/types";
import type { ShowPromptResult } from "../sessions/shared/ShowPromptResult";

const RAISE_TIMEOUT_MS = 12_000;

export async function raisePrompt(
	server: string,
	id: string,
): Promise<ShowPromptResult> {
	try {
		const response = await fetch(`${server}${RAISE_PROMPT_PATH}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ id }),
			signal: AbortSignal.timeout(RAISE_TIMEOUT_MS),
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
