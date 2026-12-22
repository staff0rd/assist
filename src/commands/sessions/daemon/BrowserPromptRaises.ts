import { randomUUID } from "node:crypto";
import type { ShowPromptResult } from "../shared/ShowPromptResult";
import { type SessionClient, sendTo } from "./broadcast";

const RAISE_TIMEOUT_MS = 14_000;

type Pending = {
	client: SessionClient;
	settle: (result: ShowPromptResult) => void;
};

/** Raises asked of the waiting commands and not yet answered. */
export class BrowserPromptRaises {
	private readonly pending = new Map<string, Pending>();

	ask(client: SessionClient): Promise<ShowPromptResult> {
		const requestId = randomUUID();
		return new Promise((resolve) => {
			const settle = (result: ShowPromptResult) => {
				clearTimeout(timer);
				this.pending.delete(requestId);
				resolve(result);
			};
			const timer = setTimeout(
				() =>
					settle({ ok: false, reason: "the waiting command did not answer" }),
				RAISE_TIMEOUT_MS,
			);
			this.pending.set(requestId, { client, settle });
			sendTo(client, { type: "raise-browser-prompt", requestId });
		});
	}

	answer(
		client: SessionClient,
		requestId: unknown,
		result: ShowPromptResult,
	): void {
		const raise = this.pending.get(String(requestId));
		if (raise?.client === client) raise.settle(result);
	}

	/** The command's prompt closed, so there is nothing left to bring forward. */
	drop(client: SessionClient): void {
		for (const raise of this.pending.values())
			if (raise.client === client) raise.settle({ ok: true });
	}
}
