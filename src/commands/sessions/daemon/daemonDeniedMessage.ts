import { connectToDaemon } from "./connectToDaemon";
import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";

/** The denial to report when a daemon request got no reply, or undefined when access was not the reason. */
export async function daemonDeniedMessage(): Promise<string | undefined> {
	try {
		(await connectToDaemon()).destroy();
	} catch (error) {
		if (error instanceof DaemonAccessDeniedError) return error.message;
	}
	return undefined;
}
