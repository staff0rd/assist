import type {
	BrowserChoice,
	BrowserIdentity,
} from "../../../extension/browserLink/types";
import { matchesBrowser } from "./matchesBrowser";

type Held = { browser: BrowserIdentity; over: Promise<void> };

/** Keeps commands for a browser that assist is restarting until it is back. */
export function createRestartHold() {
	let held: Held | undefined;

	const isFor = ({ browser }: Held, choice: BrowserChoice) =>
		typeof choice === "string"
			? matchesBrowser(browser, choice)
			: browser.agentProfile === choice.agentProfile;

	return {
		/** Holds this browser's commands until the returned function is called. */
		start(browser: BrowserIdentity): () => void {
			let release = () => {};
			const over = new Promise<void>((resolve) => {
				release = resolve;
			});
			const current = { browser, over };
			held = current;
			return () => {
				if (held === current) held = undefined;
				release();
			};
		},
		browser: (): BrowserIdentity | undefined => held?.browser,
		/** Resolves to whether the command had to wait. */
		async wait(choice: BrowserChoice): Promise<boolean> {
			if (!held || !isFor(held, choice)) return false;
			await held.over;
			return true;
		},
	};
}
