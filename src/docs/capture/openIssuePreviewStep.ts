import type { CaptureSetupStep } from "../captureSetupStepSchema";
import type { CaptureHome } from "./createCaptureHome";
import { holdPreviewOpen } from "./holdPreviewOpen";

export async function openIssuePreviewStep(
	capture: CaptureHome,
	step: CaptureSetupStep,
): Promise<boolean> {
	if ("issue" in step) {
		const { session, ...preview } = step.issue;
		await holdPreviewOpen(capture, session, {
			kind:
				preview.previousBody === undefined
					? "github-issue"
					: "github-issue-edit",
			prNumber: null,
			...preview,
		});
	} else if ("refine" in step) {
		const { session, epic, stories } = step.refine;
		await holdPreviewOpen(capture, session, {
			kind: "github-issue-refine",
			title: epic
				? `Refine stories of ${epic.repo}#${epic.number}`
				: `Refine ${stories.length} stories`,
			body: JSON.stringify({
				epic,
				stories: stories.map((story) => ({
					...story,
					matchesGitHub: story.matchesGitHub ?? false,
				})),
			}),
			prNumber: null,
		});
	} else return false;
	return true;
}
