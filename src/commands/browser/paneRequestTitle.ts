import type { PanePrompt } from "./paneRequestDetails";

export const paneRequestTitle = ({
	wants,
	script,
	ask,
}: Pick<PanePrompt, "wants" | "script" | "ask">): string => {
	if (ask.signin?.fields.every((name) => name === "code"))
		return `Enter the code for ${ask.signin.host}`;
	return script === undefined && !ask.signin
		? `Let assist ${wants}?`
		: `${wants.charAt(0).toUpperCase()}${wants.slice(1)}?`;
};
