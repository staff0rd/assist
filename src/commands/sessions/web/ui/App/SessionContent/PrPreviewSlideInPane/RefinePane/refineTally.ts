import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

export function refineTally(stories: RefineStoryDraft[]): string {
	const statuses = stories.map(refineStoryStatus);
	const count = (status: string) => statuses.filter((s) => s === status).length;
	const parts = [`${count("pushed")} of ${stories.length} pushed`];
	if (count("ok")) parts.push(`${count("ok")} ready to push`);
	if (count("work")) parts.push(`${count("work")} need work`);
	const unreviewed = count("review") + count("partial");
	if (unreviewed) parts.push(`${unreviewed} to review`);
	return parts.join(" · ");
}
