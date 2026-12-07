import type { Session } from "../createSession";
import { createWorkflowOutputBuffer } from "../sdk/createWorkflowOutputBuffer";
import { throttleNotify } from "../shell/throttleNotify";
import type { InstallProgress } from "./InstallProgress";

const MAX_LINES = 200;

export function trackSeedingInstall(
	session: Session,
	notify: () => void,
): InstallProgress & { end: () => void } {
	const buffer = createWorkflowOutputBuffer(MAX_LINES);
	let current: string | undefined;
	const publish = throttleNotify(() => {
		if (!session.seedingInstall) return;
		session.seedingInstall = {
			...session.seedingInstall,
			lines: buffer.lines(),
		};
		notify();
	});
	return {
		installing(path) {
			session.seeding = `Installing dependencies${path ? ` in ${path}` : ""}…`;
			if (!session.seedingInstall || current !== path)
				session.seedingInstall = {
					startedAt: Date.now(),
					lines: buffer.lines(),
				};
			current = path;
			notify();
		},
		output(stream, chunk) {
			buffer.append(stream, chunk);
			publish();
		},
		end() {
			publish.cancel();
			session.seeding = undefined;
			session.seedingInstall = undefined;
		},
	};
}
