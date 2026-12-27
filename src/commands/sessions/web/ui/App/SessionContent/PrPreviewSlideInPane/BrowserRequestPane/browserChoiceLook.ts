import type { BrowserAnswer } from "../../../../../../shared/browserRequestSchema";

export function browserChoiceLook(answer: BrowserAnswer) {
	if (answer === "deny")
		return { color: "error", variant: "outlined" } as const;
	return {
		color: "primary",
		variant: answer === "allow-hour" ? "outlined" : "contained",
	} as const;
}
