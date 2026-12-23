import type { SharedRule } from "../../../shared/types";
import { changedRule } from "./changedRule";
import { repoChanges } from "./repoChanges";
import type { SharedRuleChange } from "./SharedRuleChange";

type SharedRulePreview = {
	title: string;
	/** Describes the change in words, for where a diff can't be shown. */
	summary: string;
	body: string;
	previousBody?: string;
};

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

function changeSummary(change: SharedRuleChange): string {
	const { before, after } = change;
	const rule = changedRule(change);
	const renamed =
		before && after && before.title !== after.title
			? ` (was: ${before.title})`
			: "";
	return [
		`**Title:** ${rule.title}${renamed}`,
		...repoBlocks(change),
		`**${textLabel(change)}:**`,
		rule.text,
	].join("\n\n");
}

function ruleBody({ title, text, repos }: SharedRule): string {
	return [
		`**Title:** ${title}`,
		`**Applies to:**\n\n${repoList(repos)}`,
		"**Text:**",
		text,
	].join("\n\n");
}

export function sharedRulePreview(change: SharedRuleChange): SharedRulePreview {
	const { before, after } = change;
	const verb = !before ? "Add" : after ? "Change" : "Delete";
	const title = `${verb} shared rule: ${changedRule(change).title}`;
	const summary = changeSummary(change);
	if (!before || !after) return { title, summary, body: summary };
	return {
		title,
		summary,
		body: ruleBody(after),
		previousBody: ruleBody(before),
	};
}
