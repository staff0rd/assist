import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";

const largestCount = 5;
const sourceLabel = { shipped: "shipped by assist", rules: "your rules" };
const count = (chars: number) => chars.toLocaleString("en-US");

function sizeLine(payload: AdvicePayload): string {
	const { chars, limit, over } = payloadBudget(payload);
	const status = over > 0 ? ` — over by ${count(over)}` : "";
	return `The SessionStart instructions \`assist advise\` composes for this repo are ${count(chars)} / ${count(limit)} chars${status}. Over the limit, Claude Code shows sessions only a ~2 KB preview.`;
}

function largestSections({ sections }: AdvicePayload): string[] {
	return [...sections]
		.sort((a, b) => b.chars - a.chars)
		.slice(0, largestCount)
		.map(
			({ title, source, chars }) =>
				`- ${title} (${sourceLabel[source]}): ${count(chars)}`,
		);
}

function scopeLines({ scopes }: AdvicePayload): string[] {
	return scopes
		.filter(({ chars }) => chars > 0)
		.sort((a, b) => b.chars - a.chars)
		.map(({ id, chars }) => `- ${id}: ${count(chars)}`);
}

export function formatShorteningRequest(payload: AdvicePayload): string {
	const { shipped, rules } = payloadBudget(payload);
	const scopes = scopeLines(payload);
	return [
		"Suggest how to shorten the session instructions payload.",
		sizeLine(payload),
		`- Shipped by assist: ${count(shipped)}\n- Your rules: ${count(rules)}`,
		`Largest sections:\n${largestSections(payload).join("\n")}`,
		...(scopes.length > 0
			? [`advice.rules chars by scope:\n${scopes.join("\n")}`]
			: []),
		"Propose shorter wording for advice.rules entries, or deleting ones that are redundant, as rule edits and deletes for me to approve or reject in the Rules page's rule-change review pane. Don't edit advice.rules or any config directly, and leave the shipped sections alone.",
	].join("\n\n");
}
