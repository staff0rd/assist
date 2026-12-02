import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotTarget } from "./readAutopilotTarget";

const WINDOW_LABELS = { five_hour: "5h", seven_day: "7d" } as const;

/** Why usage holds a scheduled tick back, or undefined when both windows are green. */
export function usageBlockReason(
	deps: AutopilotDeps,
	target: AutopilotTarget,
): string | undefined {
	const levels = deps.usageLevels?.(target.harness);
	if (!levels) return undefined;
	const blocking = (Object.keys(WINDOW_LABELS) as (keyof typeof levels)[])
		.filter((window) => levels[window] !== "ok")
		.map((window) => `${WINDOW_LABELS[window]} ${levels[window]}`);
	return blocking.length ? `usage ${blocking.join(", ")}` : undefined;
}
