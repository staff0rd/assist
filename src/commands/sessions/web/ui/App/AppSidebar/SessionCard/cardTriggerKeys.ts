import type { KeyboardEvent } from "react";

const attribute = "data-card-trigger";
const selector = `[${attribute}]`;

const cardOf = (element: HTMLElement) =>
	element.closest<HTMLElement>("[data-session-id]");

/* why: Tab inside the card list cycles cards, so the buttons inside a card
 * would otherwise be unreachable from the keyboard. */
export const cardTriggerKeys = {
	cardKeyDown: (event: KeyboardEvent<HTMLElement>) => {
		if (event.key !== "ArrowRight" || event.target !== event.currentTarget)
			return;
		const trigger = event.currentTarget.querySelector<HTMLElement>(selector);
		if (!trigger) return;
		event.preventDefault();
		trigger.focus();
	},
	triggerProps: {
		[attribute]: true,
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
			const card = cardOf(event.currentTarget);
			if (event.key === "ArrowLeft") {
				event.preventDefault();
				card?.focus();
			}
			if (event.key !== "ArrowRight" || !card) return;
			const triggers = [...card.querySelectorAll<HTMLElement>(selector)];
			event.preventDefault();
			triggers[triggers.indexOf(event.currentTarget) + 1]?.focus();
		},
	},
};
