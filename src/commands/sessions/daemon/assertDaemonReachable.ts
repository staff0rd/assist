import { connectToDaemon } from "./connectToDaemon";
import { daemonUnavailableMessage } from "./daemonUnavailableMessage";

export async function assertDaemonReachable(): Promise<void> {
	const socket = await connectToDaemon().catch((error) => {
		throw new Error(daemonUnavailableMessage(error));
	});
	socket.destroy();
}
