import { useState } from "react";
import { asSentence } from "./asSentence";

/** Tracks one attempt at a time to send the details, and why the last was not taken. `problem` is shown until the first. */
export function useSigninSending(problem: string | undefined) {
	const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
	const [error, setError] = useState(problem);
	return {
		busy: state !== "idle",
		error,
		/** Whether what `send` sent was taken. */
		async attempt(send: () => Promise<string | undefined>): Promise<boolean> {
			setState("sending");
			setError(undefined);
			const failure = await send();
			setState(failure === undefined ? "sent" : "idle");
			if (failure !== undefined) setError(asSentence(failure));
			return failure === undefined;
		},
	};
}
