import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";

export function daemonUnavailableMessage(error: unknown): string {
	return error instanceof DaemonAccessDeniedError
		? error.message
		: "No sessions daemon is running";
}
