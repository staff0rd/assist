import type { SessionClient } from "./broadcast";
import { BrowserPromptTracker } from "./BrowserPromptTracker";
import type { Session } from "./createSession";
import { LastUsedDashboard } from "./LastUsedDashboard";
import { PendingSwitches } from "./PendingSwitches";
import { VerifyTracker } from "./VerifyTracker";

/** State that lasts only as long as the connection that reported it. */
export class ConnectionTrackers {
	readonly verify: VerifyTracker;
	readonly browserPrompts: BrowserPromptTracker;
	readonly dashboards = new LastUsedDashboard();
	readonly switches = new PendingSwitches();

	constructor(sessions: Map<string, Session>, notify: () => void) {
		this.verify = new VerifyTracker(sessions, notify);
		this.browserPrompts = new BrowserPromptTracker(sessions, notify);
	}

	clear(client: SessionClient): void {
		this.verify.clear(client);
		this.browserPrompts.clear(client);
		this.dashboards.forget(client);
	}
}
