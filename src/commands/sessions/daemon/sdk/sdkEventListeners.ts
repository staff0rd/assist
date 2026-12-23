import type { SdkSessionEvent } from "../../../../shared/harnessAdapters/types";

type Listener = (event: SdkSessionEvent) => void;

export function sdkEventListeners() {
	const listeners: Listener[] = [];
	let resumed = false;
	let conversation: SdkSessionEvent | undefined;
	let model: SdkSessionEvent | undefined;
	return {
		onEvent: (listener: Listener) => {
			listeners.push(listener);
			/* why: a resume can complete before the daemon wires the session's
			 * listeners, and a missed resumed event leaves the composer locked. */
			if (resumed) listener({ kind: "resumed" });
			if (conversation) listener(conversation);
			if (model) listener(model);
		},
		emit: (event: SdkSessionEvent) => {
			if (event.kind === "resumed") resumed = true;
			if (event.kind === "conversation") conversation = event;
			if (event.kind === "model") model = event;
			for (const listener of listeners) listener(event);
		},
	};
}
