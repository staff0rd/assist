import { harnessCapability } from "../../../../../../shared/harnessAdapters/harnessCapability";
import type { HarnessKind } from "../../../../../../shared/harnesses";

export type ShorteningTarget = { harness: HarnessKind; path: string };

const auditSteps = [
	"First audit the instructions. Write the output of `assist advise` to a scratch file outside the repo, then run the prompt-audit from the `claude-api` skill on that file, naming its path. Use the audit as a report only: don't apply its proposed diff. If the skill or its prompt-audit is unavailable or fails, tell me the audit was skipped and why, then carry on with the shortening below.",
	"Turn each audit finding about an advice.rules entry into a rule edit or delete. Report findings about the shipped sections in this session only.",
	"Then propose shorter wording for the advice.rules entries that are left, or deleting ones that are redundant.",
];

const shortenOnly =
	"Propose shorter wording for advice.rules entries, or deleting ones that are redundant.";

function filingSteps(path: string, server: string | undefined): string[] {
	const options = `--scope <id> --path "${path}"${server ? ` --server ${server}` : ""}`;
	return [
		[
			"Use these commands to file each edit or delete for me to approve or reject on the Rules page:",
			`- List the advice.rules entries by scope id: \`assist rules list "${path}" --scopes\``,
			`- Propose an edit: \`assist rules propose edit "<title>" --text "<new text>" ${options}\` (add \`--title "<new title>"\` to retitle it)`,
			`- Propose a delete: \`assist rules propose delete "<title>" ${options}\``,
		].join("\n"),
		"Each rule can have only one change awaiting approval, so decide its final wording before filing it. If a rule is not in that list or a command fails, report the suggestion and the reason in this session instead.",
		"Shared rules are changed separately: propose those with `assist rules shared edit` or `assist rules shared delete`, which ask for my approval first.",
		"Don't edit advice.rules or any config directly, and leave the shipped sections alone.",
	];
}

export function shorteningSteps(
	{ harness, path }: ShorteningTarget,
	server: string | undefined,
): string[] {
	const audits = harnessCapability(harness, "prompts.audit").supported;
	return [
		...(audits ? auditSteps : [shortenOnly]),
		...filingSteps(path, server),
	];
}
