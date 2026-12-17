import { loadJson } from "../../shared/loadJson";
import type { PickedRoamActivity } from "./pickRoamActivity";

export const ROAM_ACTIVITY_STATE_FILE = "roam-activity.json";

export type RoamActivityState = {
	tokenFingerprint?: string;
	userId?: string;
	activity?: PickedRoamActivity;
};

export function loadRoamActivityState(): RoamActivityState {
	return loadJson<RoamActivityState>(ROAM_ACTIVITY_STATE_FILE);
}
