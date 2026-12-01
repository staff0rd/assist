import { apiUrl } from "../apiUrl";

const REPORT_TIMEOUT_MS = 10_000;

export async function postReportBatch(
	path: string,
	body: unknown,
): Promise<boolean> {
	try {
		const res = await fetch(apiUrl(path), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
			signal: AbortSignal.timeout(REPORT_TIMEOUT_MS),
		});
		return res.ok;
	} catch {
		return false;
	}
}
