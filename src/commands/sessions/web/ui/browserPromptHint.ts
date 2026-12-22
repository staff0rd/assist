import type { BrowserPrompt } from "../../shared/SessionInfoBase";

export function browserPromptHint({ wants }: BrowserPrompt): string {
	return `Firefox is asking to let assist ${wants}. Click to show it.`;
}
