import { saveJson } from "../../shared/loadJson";
import {
	ROAM_ACTIVITY_STATE_FILE,
	type RoamActivityState,
} from "./loadRoamActivityState";

export function saveRoamActivityState(state: RoamActivityState): void {
	try {
		saveJson(ROAM_ACTIVITY_STATE_FILE, state);
	} catch {
		// Best effort — a hook must never fail on a state write
	}
}
