import type { PromptAnswer } from "./types";

const BUSY = "the sign-in details are already being sent";

/** Lets one submission run at a time, and keeps an answer given meanwhile for when it is over. */
export function createSendTurn(take: (answer: PromptAnswer) => void) {
	let sending = false;
	let meanwhile: PromptAnswer | undefined;

	function takeMeanwhile(): void {
		if (meanwhile) take(meanwhile);
	}

	return {
		takeMeanwhile,
		answer(given: PromptAnswer): void {
			if (!sending) return take(given);
			meanwhile = given;
			throw new Error(BUSY);
		},
		/** Runs the submission; resolves once it calls `onSent`, or ends. */
		async run(send: (onSent: () => void) => Promise<void>): Promise<void> {
			if (sending) throw new Error(BUSY);
			sending = true;
			return new Promise((resolve, reject) => {
				send(resolve)
					.finally(() => {
						sending = false;
						takeMeanwhile();
					})
					.then(resolve, reject);
			});
		},
	};
}
