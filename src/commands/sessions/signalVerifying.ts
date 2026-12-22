import { holdDaemonSignal } from "./holdDaemonSignal";

export function signalVerifying(): () => void {
	return holdDaemonSignal({ type: "verify-started" });
}
