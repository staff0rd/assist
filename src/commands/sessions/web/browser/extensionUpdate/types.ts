import type { ProfileProcess } from "../../../../extension/firefox/profileProcess";
import type {
	BrowserIdentity,
	WindowOwner,
} from "../../../../extension/browserLink/types";
import type { createAgentAccess } from "../createAgentAccess";

/** The one try at installing a packed build, kept on disk so that a web server restart neither repeats nor abandons it. */
export type UpdateAttempt = {
	profile: string;
	version: string;
	state: "restarting" | "done" | "failed";
	reason?: string;
	at: number;
	/** The web server that made it, by its port. */
	port: number;
	browser: BrowserIdentity;
	/** The Firefox process to quit. */
	pid: number;
	/** Marks the windows to give back to their sessions. */
	code: string;
	windows: number;
};

/** Why the agent profile's process can't be quit. */
export type LeftRunning = Exclude<ProfileProcess, number>;

export type UpdateDeps = {
	port: number;
	profile: () => string;
	agent: ReturnType<typeof createAgentAccess>;
	newerPacked: (version: string) => Promise<string | undefined>;
	/** The sessions whose windows may be open. */
	owners: () => Promise<WindowOwner[]>;
	attempts: {
		get: () => UpdateAttempt | undefined;
		set: (attempt: UpdateAttempt) => void;
	};
	firefox: {
		processOf: (profile: string) => Promise<ProfileProcess>;
		quit: (pid: number) => Promise<boolean>;
		/** Starts the profile with the tabs it had, resolving to why it could not, if it could not. */
		start: (profile: string) => Promise<string | undefined>;
	};
};
