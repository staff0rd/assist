import { apiFetch } from "../../../../apiFetch";
import { reportCaughtError } from "../../../../clientFailures/reportCaughtError";
import { failedResponseError } from "../../../../failedResponseError";

/** Asks this computer's web server to use 1Password, which can wait for the user to unlock it. */
export async function postOnePassword<T>(
	path: string,
	body: object,
	timeoutMs: number,
): Promise<{ data: T } | { error: string }> {
	try {
		const response = await apiFetch(path, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
			timeoutMs,
			// why: the reason can name the 1Password item or account, and failures are logged
			capture: false,
		});
		if (response.ok) return { data: (await response.json()) as T };
		return {
			error: (await failedResponseError(response)) ?? "assist did not take it",
		};
	} catch (error) {
		reportCaughtError(error, "using 1Password");
		return {
			error:
				"assist could not be reached, so check the page in Firefox before trying again",
		};
	}
}
