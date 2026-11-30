import type { RefineStory } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { apiFetch } from "../../../../apiFetch";
import { withNode } from "../../../../withNode";

type RefineResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export async function postRefineRequest<T>(
	path: string,
	story: RefineStory,
	openedBody: string,
	node: string | undefined,
): Promise<RefineResponse<T>> {
	try {
		const res = await apiFetch(withNode(path, node), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ story, openedBody }),
			capture: false,
			timeoutMs: 60_000,
		});
		const body = (await res.json().catch(() => ({}))) as T & { error?: string };
		if (res.ok || res.status === 409) return { ok: true, data: body };
		return {
			ok: false,
			error: body.error ?? `Request failed (HTTP ${res.status})`,
		};
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : String(error),
		};
	}
}
