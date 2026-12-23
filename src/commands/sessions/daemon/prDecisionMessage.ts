const FORWARDED = [
	"reason",
	"comments",
	"screenshots",
	"body",
	"reviewAfter",
	"announceAfter",
	"draft",
	"autoMerge",
	"alsoToChannel",
	"autostart",
	"startOn",
	"startYolo",
	"newSession",
	"checklist",
	"reviewEvent",
	"reviewComments",
	"dismissed",
	"restart",
	"answers",
	"yolo",
	"autopilot",
] as const;

export function prDecisionMessage(
	requestId: string,
	d: Record<string, unknown>,
): Record<string, unknown> {
	return {
		type: "pr-decision",
		requestId,
		decision: d.decision,
		...Object.fromEntries(FORWARDED.map((key) => [key, d[key]])),
	};
}
