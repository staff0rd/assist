import type { Prediction } from "./AutopilotRecord";

export function predictionPrompt(
	prompt: string,
	changed: Prediction[],
): string {
	const lines = changed.map(
		(p) => `- ${p.id}: ${p.status}${p.detail ? ` — ${p.detail}` : ""}`,
	);
	return `${prompt}\n\nThis tick was started because these predictions resolved:\n${lines.join("\n")}`;
}
