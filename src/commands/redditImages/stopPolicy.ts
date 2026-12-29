type StopPolicy = {
	/** How the read that hit the stop ended; `failed` when absent. */
	outcome?: "completed" | "limited";
	/** Whether a person must act, so that collection stays paused until `resume`. */
	pauses?: true;
	/** What to do when the stop carries no page failure to say so. */
	nextAction?: string;
};

const stopPolicies = {
	"interactive-check": { pauses: true },
	blocked: { pauses: true },
	redirected: { pauses: true },
	"signed-in": { pauses: true },
	"http-error": {
		pauses: true,
		nextAction: "Check why i.redd.it refused the image.",
	},
	"not-an-image": {
		pauses: true,
		nextAction: "Check why i.redd.it did not return an image.",
	},
	"automatic-check": {},
	"unconfirmed-feed": {},
	"no-posts": {},
	"unknown-next-page": {},
	"snapshot-missing": {},
	"browser-unavailable": {},
	"site-access-missing": {},
	"page-not-started": {},
	"http-unavailable": { nextAction: "Retry later." },
	"download-failed": { nextAction: "Retry later." },
	"local-error": {
		nextAction: "Check the store in ~/.assist/reddit-images and retry.",
	},
	"daily-limit": { outcome: "limited", nextAction: "Retry tomorrow." },
	"page-limit": { outcome: "limited" },
	"feed-end": { outcome: "completed" },
} satisfies Record<string, StopPolicy>;

export type StopCode = keyof typeof stopPolicies;

export const stopCodes = Object.keys(stopPolicies) as StopCode[];

export function stopPolicy(code: StopCode): StopPolicy {
	return stopPolicies[code];
}
