import { loadConfigFrom } from "../../shared/loadConfigFrom";

/** Whether the target repo's config has `sessions.yolo` on; an unreadable config counts as off, as it does for a running session. */
export function targetRepoYolo(cwd: string): boolean {
	try {
		return loadConfigFrom(cwd).sessions?.yolo === true;
	} catch {
		return false;
	}
}
