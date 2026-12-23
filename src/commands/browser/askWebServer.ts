import { serverUnreachable } from "./serverUnreachable";

const TIMEOUT_MS = 10_000;

/** Reads one field from a web server route, which a server that is still running an older build lacks. */
export async function askWebServer<T>(
	server: string,
	path: string,
	field: string,
	body?: unknown,
): Promise<T> {
	const response = await fetch(`${server}${path}`, {
		method: body === undefined ? "GET" : "POST",
		body: body === undefined ? undefined : JSON.stringify(body),
		signal: AbortSignal.timeout(TIMEOUT_MS),
	}).catch(() => {
		throw serverUnreachable(server);
	});
	const data = (await response.json().catch(() => ({}))) as Record<
		string,
		unknown
	>;
	if (response.status === 404)
		throw new Error(
			`the assist web server at ${server} predates the agent profile; restart it`,
		);
	if (!response.ok || !(field in data))
		throw new Error(
			`${typeof data.error === "string" ? data.error : `assist web server returned ${response.status}`} (${server})`,
		);
	return data[field] as T;
}
