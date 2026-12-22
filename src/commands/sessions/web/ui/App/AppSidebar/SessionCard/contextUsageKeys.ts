import type { KeyboardEvent } from "react";

const attribute = "data-context-usage";

/* why: Tab inside the card list cycles cards, so the percentage would
 * otherwise be unreachable from the keyboard. */
export const contextUsageKeys = {
	cardKeyDown: (event: KeyboardEvent<HTMLElement>) => {
		if (event.key !== "ArrowRight" || event.target !== event.currentTarget)
			return;
		const trigger = event.currentTarget.querySelector<HTMLElement>(
			`[${attribute}]`,
		);
		if (!trigger) return;
		event.preventDefault();
		trigger.focus();
	},
	triggerProps: {
		[attribute]: true,
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			if (event.key !== "ArrowLeft") return;
			event.preventDefault();
			event.currentTarget.closest<HTMLElement>("[data-session-id]")?.focus();
		},
	},
};
