import type { SpawnContext } from "./types";

export function spawnContextFrom(d: Record<string, unknown>): SpawnContext {
	return {
		launchedFrom:
			(d.launchedFrom as string | undefined) ??
			(d.joinSessionId as string | undefined),
		...(typeof d.yolo === "boolean" && { yolo: d.yolo }),
		...(typeof d.autopilot === "string" && { autopilot: d.autopilot }),
		...(d.yoloSwitchedOff === true && { yoloSwitchedOff: true }),
	};
}
