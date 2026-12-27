import type {
	BrowserReply,
	WindowOwner,
} from "../../../extension/browserLink/types";

export type Pending<S> = {
	ws: S;
	owner?: WindowOwner;
	timer?: NodeJS.Timeout;
	resolve: (reply: BrowserReply) => void;
	reject: (error: Error) => void;
};

export function takePending<S>(
	pending: Map<string, Pending<S>>,
	id: string,
): Pending<S> | undefined {
	const entry = pending.get(id);
	if (!entry) return undefined;
	pending.delete(id);
	clearTimeout(entry.timer);
	return entry;
}
