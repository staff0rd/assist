import type { PricedResponse } from "./PricedResponse";
import { responsePromptTokens } from "./responsePromptTokens";
import { responseRates } from "./responseRates";

export function unpricedModels(responses: PricedResponse[]): string[] {
	const names = responses
		.filter((r) => r.outputTokens || responsePromptTokens(r))
		.filter((r) => !responseRates(r))
		.map((r) => `${r.model ?? "unnamed model"}${r.fast ? " (fast mode)" : ""}`);
	return [...new Set(names)];
}
