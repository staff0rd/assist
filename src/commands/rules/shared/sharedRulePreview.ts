import { changedRule } from "./changedRule";
import { repoChanges } from "./repoChanges";
import type { SharedRuleChange } from "./SharedRuleChange";

type SharedRulePreview = { title: string; body: string };

function repoList(repos: string[], suffix = ""): string {
	return repos.map((repo) => `- \`${repo}\`${suffix}`).join("\n");
}

function repoBlocks(change: SharedRuleChange): string[] {
	const { kept, added, removed } = repoChanges(change);
	if (!change.after)
		return [`**Will no longer apply to:**\n\n${repoList(removed)}`];
	const mark = change.before ? " — **added**" : "";
	const applies = [repoList(kept), repoList(added, mark)]
		.filter(Boolean)
		.join("\n");
	return [
		`**Applies to:**\n\n${applies}`,
		...(removed.length > 0
			? [`**Removed from:**\n\n${repoList(removed)}`]
			: []),
	];
}

function textLabel({ before, after }: SharedRuleChange): string {
	if (!before) return "Text";
	if (!after) return "Text being deleted";
	return before.text === after.text ? "Text (unchanged)" : "New text";
}

export function sharedRulePreview(change: SharedRuleChange): SharedRulePreview {
	const { before, after } = change;
	const rule = changedRule(change);
	const verb = !before ? "Add" : after ? "Change" : "Delete";
	const renamed =
		before && after && before.title !== after.title
			? ` (was: ${before.title})`
			: "";
	return {
		title: `${verb} shared rule: ${rule.title}`,
		body: [
			`**Title:** ${rule.title}${renamed}`,
			...repoBlocks(change),
			`**${textLabel(change)}:**`,
			rule.text,
		].join("\n\n"),
	};
}
