import { errorMessage } from "../errorMessage";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createCloseChecks(
	delaysMs: number[],
	isSettledAfterCheck: () => Promise<boolean>,
) {
	let waiting = false;

	async function check(): Promise<void> {
		for (const delay of delaysMs) {
			await sleep(delay);
			waiting = false;
			if (await isSettledAfterCheck()) return;
		}
	}

	return function start(): void {
		if (waiting) return;
		waiting = true;
		void check().catch((error) =>
			console.log(
				`browser link: could not tile after a window closed: ${errorMessage(error)}`,
			),
		);
	};
}
