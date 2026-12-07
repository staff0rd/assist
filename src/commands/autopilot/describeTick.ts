import type { AutopilotTick } from "../sessions/daemon/autopilot/AutopilotRecord";
import { type LabelPart, labelText, usageLimitParts } from "./usageLimitParts";

export function tickParts(
	tick: AutopilotTick,
	time: (iso: string) => string,
): LabelPart[] {
	if (tick.usage)
		return [
			{ text: `${time(tick.at)} · held ` },
			...usageLimitParts(tick.usage),
		];
	const detail = tick.reason ?? tick.sessionId;
	return [
		{
			text: `${time(tick.at)} · ${tick.outcome}${detail ? `, ${detail}` : ""}`,
		},
	];
}

export function describeTick(
	tick: AutopilotTick,
	time: (iso: string) => string,
): string {
	return labelText(tickParts(tick, time));
}
