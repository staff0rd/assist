import { holdDaemonSignal } from "./holdDaemonSignal";

export function signalBrowserPrompt(wants: string): () => void {
	return holdDaemonSignal({ type: "browser-prompt", wants });
}
