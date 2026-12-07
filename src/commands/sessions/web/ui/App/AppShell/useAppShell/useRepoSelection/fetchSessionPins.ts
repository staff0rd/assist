import { apiFetch } from "../../../../apiFetch";

export async function fetchSessionPins(
	cwds: string[],
	signal: AbortSignal,
): Promise<Record<string, string>> {
	const query = new URLSearchParams(cwds.map((cwd) => ["cwd", cwd]));
	const res = await apiFetch(`/api/session-pins?${query}`, { signal });
	if (!res.ok) return {};
	const body = (await res.json()) as { pins?: Record<string, string> };
	return body.pins ?? {};
}
