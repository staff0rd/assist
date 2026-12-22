import type { SessionClient } from "./broadcast";
import type { BrowserPrompt } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

type OpenPrompt = { sessionId: string; prompt: BrowserPrompt };

export class BrowserPromptTracker {
	private readonly openByClient = new Map<SessionClient, OpenPrompt>();

	constructor(
		private readonly sessions: Map<string, Session>,
		private readonly notify: () => void,
	) {}

	open(client: SessionClient, sessionId: string, wants: string): void {
		if (!this.sessions.has(sessionId)) {
			daemonLog(
				`browser-prompt for unknown session id=${sessionId} (ignoring)`,
			);
			return;
		}
		daemonLog(`browser-prompt received: id=${sessionId} wants=${wants}`);
		this.openByClient.delete(client);
		this.openByClient.set(client, {
			sessionId,
			prompt: { wants, since: Date.now() },
		});
		this.showNewest(sessionId);
	}

	clear(client: SessionClient): void {
		const open = this.openByClient.get(client);
		if (!open) return;
		this.openByClient.delete(client);
		daemonLog(
			`browser-prompt connection closed: id=${open.sessionId} wants=${open.prompt.wants}`,
		);
		this.showNewest(open.sessionId);
	}

	private showNewest(sessionId: string): void {
		const session = this.sessions.get(sessionId);
		if (session)
			session.browserPrompt = [...this.openByClient.values()]
				.filter((open) => open.sessionId === sessionId)
				.at(-1)?.prompt;
		this.notify();
	}
}
