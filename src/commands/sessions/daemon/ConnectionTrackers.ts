import type { SessionClient } from "./broadcast";
import { BrowserPromptTracker } from "./BrowserPromptTracker";
import type { Session } from "./createSession";
import { VerifyTracker } from "./VerifyTracker";

/** Session state that lasts only as long as the CLI connection that reported it. */
export class ConnectionTrackers {
	readonly verify: VerifyTracker;
	readonly browserPrompts: BrowserPromptTracker;

	constructor(sessions: Map<string, Session>, notify: () => void) {
		this.verify = new VerifyTracker(sessions, notify);
		this.browserPrompts = new BrowserPromptTracker(sessions, notify);
	}

	clear(client: SessionClient): void {
		this.verify.clear(client);
		this.browserPrompts.clear(client);
	}
}
