import type { RefinePushReview } from "./RefinePushReview";

export function pushReviewText(
	review: RefinePushReview,
	target: string,
	isNew: boolean,
) {
	if (review.status === "changed")
		return {
			heading: `${target} changed on GitHub`,
			explanation:
				"The body changed on GitHub after the pane opened, so nothing was pushed. This is what changed; reopen the pane to refine from the current body. Select diff lines to comment to the agent.",
		};
	if (isNew)
		return {
			heading: `Create ${target} on GitHub`,
			explanation:
				"Creates this issue on GitHub, as a sub-issue of the epic when there is one. Select diff lines to comment to the agent.",
			approve: "Approve create",
		};
	return {
		heading: `Push ${target} to GitHub`,
		explanation:
			"Only this change is written to the issue body. Everything else stays as it is on GitHub. Select diff lines to comment to the agent.",
		approve: "Approve push",
	};
}
