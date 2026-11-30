import { refinePushApiPath } from "../../../../../../../github/issue/refine/refinePushApiPath";
import type { RefineStory } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { apiFetch } from "../../../../apiFetch";
import { withNode } from "../../../../withNode";

export async function pushRefineStory(
	story: RefineStory,
	node: string | undefined,
): Promise<string | null> {
	try {
		const res = await apiFetch(withNode(refinePushApiPath, node), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(story),
			capture: false,
			timeoutMs: 60_000,
		});
		if (res.ok) return null;
		const body = (await res.json().catch(() => ({}))) as { error?: string };
		return body.error ?? `Push failed (HTTP ${res.status})`;
	} catch (error) {
		return error instanceof Error ? error.message : String(error);
	}
}
