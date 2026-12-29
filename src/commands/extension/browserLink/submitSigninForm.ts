import { isHiddenElement } from "./isHiddenElement";
import { pressEnterKey } from "./pressEnterKey";

const ENABLED_WITHIN_MS = 1_000;
const POLL_MS = 50;

const SUBMIT_WORDS =
	/^(sign|log) ?-?(in|on)\b|^(continue|next|submit|verify|confirm)\b/i;

type Button = HTMLButtonElement | HTMLInputElement;

const pause = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

const labelOf = (button: Button): string =>
	(button.textContent || button.value || button.ariaLabel || "").trim();

function parentOf(element: Element): Element | null {
	const root = element.getRootNode();
	return (
		element.parentElement ?? (root instanceof ShadowRoot ? root.host : null)
	);
}

/** The button that a browser presses on Enter: the form's first submit button. */
const defaultButton = (form: HTMLFormElement): Button | undefined =>
	([...form.elements] as Button[]).find(
		({ localName, type }) =>
			["button", "input"].includes(localName) && type === "submit",
	);

/** The closest button named like a sign-in's, for fields outside any form. */
function nearbyButton(field: Element): Button | undefined {
	for (let near = parentOf(field); near; near = parentOf(near)) {
		const found = [
			...near.querySelectorAll<Button>("button, input[type=submit]"),
		].find(
			(button) =>
				!isHiddenElement(button) && SUBMIT_WORDS.test(labelOf(button)),
		);
		if (found) return found;
	}
	return undefined;
}

// why: many pages enable the button only once their own code has seen the typed values
async function waitUntilEnabled(button: Button): Promise<void> {
	const deadline = Date.now() + ENABLED_WITHIN_MS;
	while (button.disabled) {
		if (Date.now() >= deadline)
			throw new Error(
				"the site's sign-in button stayed disabled, so nothing was submitted",
			);
		await pause(POLL_MS);
	}
}

/** Submits the form that `field` is in, as pressing Enter there would, or else presses the sign-in button next to it. */
export async function submitSigninForm(field: HTMLElement): Promise<void> {
	const form = (field as HTMLInputElement).form ?? undefined;
	const button = form ? defaultButton(form) : nearbyButton(field);
	if (button) await waitUntilEnabled(button);
	if (!form && button) return button.click();
	if (!pressEnterKey(field) || !form) return;
	if (button) button.click();
	else form.requestSubmit();
}
