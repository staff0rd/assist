import type {
	BrowserAnswer,
	BrowserRequestDetails,
} from "../../../../../../shared/browserRequestSchema";

export type BrowserRequestChoice = { answer: BrowserAnswer; label: string };

/** The answers offered, with the main one last. */
export function browserRequestChoices(
	request: Pick<BrowserRequestDetails, "allowIn" | "script"> | undefined,
): BrowserRequestChoice[] {
	const isScript = request?.script !== undefined;
	const deny: BrowserRequestChoice = {
		answer: "deny",
		label: isScript ? "Don't run" : "Deny",
	};
	if (request?.allowIn !== "pane") return [deny];
	if (!isScript) return [deny, { answer: "allow", label: "Allow" }];
	return [
		deny,
		{ answer: "allow-hour", label: "Allow for 1 hour" },
		{ answer: "run", label: "Run" },
	];
}
