import { stripLegacyAdviceKeys } from "./stripLegacyAdviceKeys";
import { stripLegacyBacklogKeys } from "./stripLegacyBacklogKeys";
import { stripLegacyReviewKeys } from "./stripLegacyReviewKeys";
import { stripLegacyRoamKeys } from "./stripLegacyRoamKeys";
import { stripLegacySectionKeys } from "./stripLegacySectionKeys";

function stripRepos(repos: unknown): unknown {
	if (!repos || typeof repos !== "object") return repos;
	return Object.fromEntries(
		Object.entries(repos as Record<string, unknown>).map(([name, entry]) => [
			name,
			entry && typeof entry === "object"
				? stripLegacyConfigKeys(entry as Record<string, unknown>)
				: entry,
		]),
	);
}

export function stripLegacyConfigKeys(
	config: Record<string, unknown>,
): Record<string, unknown> {
	const stripped = { ...config };
	if (stripped.repos) stripped.repos = stripRepos(stripped.repos);
	if (stripped.backlog)
		stripped.backlog = stripLegacyBacklogKeys(stripped.backlog);
	if (stripped.backlog === undefined) delete stripped.backlog;
	delete stripped.cliReadVerbs;
	if (stripped.roam) stripped.roam = stripLegacyRoamKeys(stripped.roam);
	if (stripped.roam === undefined) delete stripped.roam;
	const news = stripped.news;
	if (news && typeof news === "object" && "feeds" in news) {
		const { feeds: _feeds, ...rest } = news as Record<string, unknown>;
		stripped.news = rest;
	}
	stripLegacySectionKeys(stripped);
	if (stripped.advice) stripped.advice = stripLegacyAdviceKeys(stripped.advice);
	if (stripped.review) stripped.review = stripLegacyReviewKeys(stripped.review);
	return stripped;
}
