import type {
	BrowserChoice,
	BrowserOp,
	BrowserRelayReply,
} from "../../../extension/browserLink/types";
import { errorMessage } from "./errorMessage";
import { extensionUpdate } from "./extensionUpdate/extensionUpdate";

/** Adds to a status reply, or to the error when the agent profile is not there, where its extension update stands. */
export const noteExtensionUpdate = {
	async onReply(
		op: BrowserOp,
		reply: BrowserRelayReply,
	): Promise<BrowserRelayReply> {
		if (op !== "status" || !reply.browser?.agentProfile) return reply;
		const note = await extensionUpdate
			.describe(reply.version)
			.catch(() => undefined);
		return note ? { ...reply, extensionUpdate: note } : reply;
	},
	onError(op: BrowserOp, choice: BrowserChoice, error: unknown): string {
		const message = errorMessage(error);
		const failure =
			op === "status" && typeof choice !== "string"
				? extensionUpdate.failure()
				: undefined;
		return failure ? `${message}. ${failure}` : message;
	},
};
