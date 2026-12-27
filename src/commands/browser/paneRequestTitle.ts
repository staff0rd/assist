import type { PanePrompt } from "./paneRequestDetails";

export const paneRequestTitle = ({
	wants,
	script,
}: Pick<PanePrompt, "wants" | "script">): string =>
	script === undefined
		? `Let assist ${wants}?`
		: `${wants.charAt(0).toUpperCase()}${wants.slice(1)}?`;
