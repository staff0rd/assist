import type { BrowserOp } from "../extension/browserLink/types";
import { sendDeferCommand } from "../sessions/shared/sendDeferCommand";
import { resumedRequest } from "./resumedRequest";

const TAKEN_OVER_WITHIN_MS = 30_000;

// why: not zero, so a command chained after this one with && does not run before it has
const NOT_RUN_YET = 75;

/** Hands a request that waits on the user to the daemon's own run of this command, so that the agent can end its turn. */
export function createHandover(server: string, op: BrowserOp, after: number) {
	let accepted: Promise<boolean> | undefined;
	let asked = "";
	let timer: ReturnType<typeof setTimeout> | undefined;

	function leave(): never {
		clearTimeout(timer);
		console.log(
			`The user is being asked to let assist ${asked}, in the session's web preview pane and in Firefox. This is not a failure: the command has not run yet, so it exits with ${NOT_RUN_YET}. End your turn now and do nothing else, and do not run it again: once the user answers, its output and exit code arrive as your next message.`,
		);
		process.exit(NOT_RUN_YET);
	}

	async function offer(id: string): Promise<boolean> {
		const reply = await sendDeferCommand({
			previewKey: id,
			env: resumedRequest.env({ server, id, op, after }),
		}).catch(() => undefined);
		if (!reply?.accepted) return false;
		// why: leaving sooner would close the prompt, as nothing would be waiting on it
		timer = setTimeout(leave, TAKEN_OVER_WITHIN_MS);
		timer.unref();
		return true;
	}

	return {
		/** Resolves whether the daemon took it. It is offered only once. */
		offer(id: string, wants: string): Promise<boolean> {
			asked = wants;
			accepted ??= offer(id);
			return accepted;
		},
		/** Ends this process if the request is no longer its own. */
		async leaveIfTaken(handedOver: boolean): Promise<void> {
			if (handedOver || (await accepted)) leave();
		},
	};
}
