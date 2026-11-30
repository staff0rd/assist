import type { RefinePreview } from "../../../../../../../github/issue/refine/RefinePreview";

export function parseRefinePreview(body: string): RefinePreview {
	try {
		const parsed = JSON.parse(body) as Partial<RefinePreview> | null;
		return {
			epic: parsed?.epic,
			stories: Array.isArray(parsed?.stories) ? parsed.stories : [],
		};
	} catch {
		return { stories: [] };
	}
}
