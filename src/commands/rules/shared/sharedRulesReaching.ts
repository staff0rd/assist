import type { SharedRule } from "../../../shared/types";
import { getCachedOrigin } from "../../backlog/getCachedOrigin";
import { sameOrigin } from "./sameOrigin";

export function sharedRulesReaching(
	rules: SharedRule[] | undefined,
	cwd: string,
): SharedRule[] {
	if (!rules?.length) return [];
	const origin = getCachedOrigin(cwd);
	return rules.filter(({ repos }) =>
		repos.some((repo) => sameOrigin(repo, origin)),
	);
}
