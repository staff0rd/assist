import type { ShowPromptResult } from "../shared/ShowPromptResult";
import { BrowserPromptRaises } from "./BrowserPromptRaises";
import type { SessionClient } from "./broadcast";
import type { BrowserPrompt } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

type OpenPrompt = {
	sessionId: string;
	prompt: BrowserPrompt;
	promptId?: string;
};

export class BrowserPromptTracker {
	private readonly openByClient = new Map<SessionClient, OpenPrompt>();
	readonly raises = new BrowserPromptRaises();

	constructor(
		private readonly sessions: Map<string, Session>,
		private readonly notify: () => void,
	) {}

	open(
		client: SessionClient,
		sessionId: string,
		wants: string,
		promptId?: string,
	): void {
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
			promptId,
		});
		this.showNewest(sessionId);
	}

	/** Has the command behind that prompt, or else the one being shown, bring it to the front. */
	async raise(sessionId: string, promptId?: string): Promise<ShowPromptResult> {
		const newest = this.newest(sessionId, promptId);
		if (!newest) {
			daemonLog(`browser-prompt raise: id=${sessionId} has no open prompt`);
			return { ok: true };
		}
		const [client, { prompt }] = newest;
		const result = await this.raises.ask(client);
		daemonLog(
			`browser-prompt raise: id=${sessionId} wants=${prompt.wants} ${result.ok ? "done" : `failed: ${result.reason}`}`,
		);
		return result;
	}

	clear(client: SessionClient): void {
		this.raises.drop(client);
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
		if (session) session.browserPrompt = this.newest(sessionId)?.[1].prompt;
		this.notify();
	}

	private newest(sessionId: string, promptId?: string) {
		return [...this.openByClient]
			.filter(
				([, open]) =>
					open.sessionId === sessionId &&
					(promptId === undefined || open.promptId === promptId),
			)
			.at(-1);
	}
}
