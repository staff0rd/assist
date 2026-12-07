import type { Session } from "../createSession";
import { failHeldStart } from "../failHeldStart";
import { installFailureMessage } from "./installFailureMessage";
import { seedWorktree } from "./seedWorktree";
import { trackSeedingInstall } from "./trackSeedingInstall";

type StartHeld = (session: Session, failure?: string) => void;

export function seedHeldSession(
	session: Session,
	path: string,
	clone: string,
	notify: () => void,
	startHeld: StartHeld,
): void {
	const install = trackSeedingInstall(session, notify);
	seedWorktree(
		path,
		clone,
		(outcome) => {
			install.end();
			if (outcome.ok) {
				startHeld(session);
				return;
			}
			const failure = installFailureMessage(path, outcome);
			failHeldStart(session, failure);
			startHeld(session, failure);
		},
		install,
	);
}
