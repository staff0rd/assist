import type { CaptureHome } from "./createCaptureHome";

export function sessionIdFor(capture: CaptureHome, prompt: string): string {
	const id = capture.sessionIds.get(prompt);
	if (!id) throw new Error(`No capture session was started for "${prompt}"`);
	return id;
}
