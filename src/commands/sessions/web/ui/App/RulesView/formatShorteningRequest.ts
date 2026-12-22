import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import { payloadBudget } from "./payloadBudget";
import { type ShorteningTarget, shorteningSteps } from "./shorteningSteps";

const largestCount = 5;
const sourceLabel = {
	shipped: "shipped by assist",
	rules: "your rules",
	shared: "shared rule",
};
const count = (chars: number) => chars.toLocaleString("en-US");

function sizeLine(payload: AdvicePayload): string {
	const { chars, omitted } = payloadBudget(payload);
	const loaded =
		omitted > 0
			? `, and the last ${count(omitted)} do not fit in the session-start hooks, so sessions never load them`
			: "";
	return `The session-start instructions \`assist advise\` composes for this repo are ${count(chars)} chars${loaded}.`;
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

export function formatShorteningRequest(
	payload: AdvicePayload,
	target: ShorteningTarget,
): string {
	const { shipped, rules, shared } = payloadBudget(payload);
	const scopes = scopeLines(payload);
	return [
		"Suggest how to shorten the session instructions payload.",
		sizeLine(payload),
		`- Shipped by assist: ${count(shipped)}\n- Your rules: ${count(rules)}\n- Shared rules: ${count(shared)}`,
		`Largest sections:\n${largestSections(payload).join("\n")}`,
		...(scopes.length > 0
			? [`advice.rules chars by scope:\n${scopes.join("\n")}`]
			: []),
		...shorteningSteps(target, payload.server),
	].join("\n\n");
}
