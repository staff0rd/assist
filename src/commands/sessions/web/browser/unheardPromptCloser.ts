import type { HeldRequest } from "./HeldRequest";

/** Closes a prompt whose answer nobody is waiting for: at once, or after a while if its process may be replaced. */
export function unheardPromptCloser(
	closePrompt: (id: string) => void,
	resumeWithinMs: number,
) {
	return (held: HeldRequest): void => {
		clearTimeout(held.timer);
		const { id } = held;
		if (id === undefined || held.listener || !held.waiting) return;
		if (!held.resumed) return closePrompt(id);
		held.timer = setTimeout(() => closePrompt(id), resumeWithinMs);
		held.timer.unref();
	};
}
