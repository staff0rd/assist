import { z } from "zod";

export const FAILURE_FILE = /^failure-\d+\.png$/;

/** Why a failure has no screenshot. */
const missingScreenshot = z.enum([
	"no page was loaded",
	"assist was not allowed on the page's site in the agent browser",
	"Firefox does not let the agent browser's assist extension access all websites",
	"the agent browser's assist extension is too old to take one without asking, so update it with `assist browser open`",
	"the page changed before it could be captured",
	"the agent browser could not capture the page",
	"the agent browser returned an unusable image",
	"the image could not be saved",
]);

export const failureScreenshot = z.union([
	z.object({ file: z.string().regex(FAILURE_FILE) }),
	z.object({
		// why: failures saved by an earlier version can hold a reason that no longer exists
		missing: missingScreenshot.catch(
			"the agent browser could not capture the page",
		),
	}),
]);

export type FailureScreenshot = z.infer<typeof failureScreenshot>;

/** A capture held in memory until the failure it belongs to is recorded. */
export type PageCapture =
	| { png: Buffer }
	| { missing: z.infer<typeof missingScreenshot> };
