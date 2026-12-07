import type { LabelPart } from "../../../../../../../autopilot/usageLimitParts";
import { nextTickParts } from "../../../../../../../autopilot/nextTickParts";
import type { AutopilotStatus } from "../../../../../../daemon/autopilot/AutopilotStatus";
import { clockTime } from "./clockTime";

export function nextTickLabel(status: AutopilotStatus): LabelPart[] {
	return nextTickParts(status, clockTime);
}
