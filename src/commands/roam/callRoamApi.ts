const ROAM_API_TIMEOUT_MS = 1500;

export async function callRoamApi(
	token: string,
	method: string,
	body?: unknown,
): Promise<unknown> {
	try {
		const response = await fetch(`https://api.ro.am/v1/${method}`, {
			method: body === undefined ? "GET" : "POST",
			headers: {
				Authorization: `Bearer ${token}`,
				...(body === undefined ? {} : { "Content-Type": "application/json" }),
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			signal: AbortSignal.timeout(ROAM_API_TIMEOUT_MS),
		});
		if (!response.ok) return undefined;
		const text = await response.text();
		return text ? JSON.parse(text) : {};
	} catch {
		return undefined;
	}
}
