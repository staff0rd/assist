import {
	getCurrentOrigin,
	normalizeOrigin,
} from "../../backlog/getCurrentOrigin";
import { isFullOrigin } from "./isFullOrigin";
import { sameOrigin } from "./sameOrigin";

export function resolveSharedRuleRepo(
	input: string,
	known: string[],
	cwd: string,
): string {
	const origin = input === "." ? getCurrentOrigin(cwd) : normalizeOrigin(input);
	if (isFullOrigin(origin))
		return known.find((repo) => sameOrigin(repo, origin)) ?? origin;
	if (origin.startsWith("local:"))
		throw new Error(
			"This repo has no git remote, and shared rules match repos by git origin",
		);
	const matches = known.filter((repo) =>
		repo.toLowerCase().endsWith(`/${origin.toLowerCase()}`),
	);
	if (matches.length === 1) return matches[0];
	throw new Error(
		matches.length > 1
			? `"${input}" matches more than one repo; pass the full origin:\n  ${matches.join("\n  ")}`
			: `No known repo matches "${input}"; pass its full origin, e.g. github.com/org/repo`,
	);
}
