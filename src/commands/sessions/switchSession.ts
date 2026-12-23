import { readDaemonMessage } from "./daemon/readDaemonMessage";
import { withDaemonConnection } from "./daemon/withDaemonConnection";
import { failWith } from "./previews/failWith";

const SWITCH_TIMEOUT_MS = 5_000;

type SwitchReply = { title?: string; error?: string };

export async function switchSession(sessionId: string): Promise<void> {
	try {
		const { title, error } = await withDaemonConnection((socket, lines) => {
			const reply = readDaemonMessage<SwitchReply>(
				lines,
				SWITCH_TIMEOUT_MS,
				{ error: "Timed out waiting for the sessions daemon" },
				(data) =>
					data.type === "switch-result" ? (data as SwitchReply) : undefined,
			);
			socket.write(
				`${JSON.stringify({ type: "switch-session", sessionId })}\n`,
			);
			return reply;
		});
		if (error !== undefined) throw new Error(error);
		console.log(`Switched to ${title}`);
	} catch (error) {
		failWith(error);
	}
}
