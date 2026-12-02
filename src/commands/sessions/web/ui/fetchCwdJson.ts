import { apiFetch } from "./apiFetch";
import { withNode } from "./withNode";

export async function fetchCwdJson<T>(
	path: string,
	cwd: string,
	node?: string,
): Promise<T> {
	const res = await apiFetch(
		withNode(`${path}?cwd=${encodeURIComponent(cwd)}`, node),
	);
	const body = await res.json();
	if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
	return body;
}
