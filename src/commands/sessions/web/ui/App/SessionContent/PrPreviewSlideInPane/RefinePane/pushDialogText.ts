import type { RefinePushReview } from "./RefinePushReview";

export function pushDialogText(
	review: RefinePushReview | null,
	target: string,
	isNew: boolean,
) {
	if (review?.status === "changed")
		return {
			heading: `${target} changed on GitHub`,
			explanation:
				"The body changed on GitHub after the pane opened, so nothing was pushed. This is what changed; reopen the pane to refine from the current body.",
		};
	if (isNew)
		return {
			heading: `Create ${target} on GitHub`,
			explanation:
				"Creates this issue on GitHub, as a sub-issue of the epic when there is one.",
			approve: "Approve create",
		};
	return {
		heading: `Push ${target} to GitHub`,
		explanation:
			"Only this change is written to the issue body. Everything else stays as it is on GitHub.",
		approve: "Approve push",
	};
}
