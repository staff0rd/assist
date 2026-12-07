import type { AutopilotStatus } from "../sessions/daemon/autopilot/AutopilotStatus";
import { followUpRequester } from "./followUpRequester";
import { type LabelPart, usageLimitParts } from "./usageLimitParts";

export function nextTickParts(
	status: AutopilotStatus,
	time: (iso: string) => string,
): LabelPart[] {
	const { followUp, nextTickAt, usageHold } = status;
	if (!nextTickAt)
		return [
			{ text: status.paused ? "none while paused" : "none on this node" },
		];
	if (usageHold)
		return [{ text: `~${time(nextTickAt)} ` }, ...usageLimitParts(usageHold)];
	if (followUp && nextTickAt === followUp.at)
		return [
			{
				text: `${time(nextTickAt)} · follow-up by ${followUpRequester(followUp)}`,
			},
		];
	return [{ text: time(nextTickAt) }];
}
