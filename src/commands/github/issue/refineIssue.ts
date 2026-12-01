import { randomUUID } from "node:crypto";
import { readJsonPayload } from "../../backlog/readJsonPayload";
import { awaitPreviewApproval } from "../../sessions/shared/awaitPreviewApproval";
import { fetchEpicSubIssueOrder } from "./refine/fetchEpicSubIssueOrder";
import { formatRefineOutcome } from "./refine/formatRefineOutcome";
import { orderStories } from "./refine/orderStories";
import type { RefinePreview } from "./refine/RefinePreview";
import { refineStoriesSchema } from "./refine/refineStoriesSchema";
import { requireRefineSession } from "./refine/requireRefineSession";
import { withGitHubState } from "./refine/withGitHubState";

export async function refineIssue(options: { json: string }): Promise<void> {
	const sessionId = requireRefineSession();
	const { epic, stories } = await readJsonPayload(
		options.json,
		refineStoriesSchema,
		"set of stories to refine",
	);
	const order = epic ? fetchEpicSubIssueOrder(epic) : [];
	const preview: RefinePreview = {
		epic,
		stories: orderStories(stories, order).map(withGitHubState),
	};
	const title = epic
		? `Refine stories of ${epic.repo}#${epic.number}`
		: `Refine ${stories.length} ${stories.length === 1 ? "story" : "stories"}`;

	const decision = await awaitPreviewApproval(
		title,
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body: JSON.stringify(preview),
			prNumber: null,
			kind: "github-issue-refine",
		},
		{ rejectIsOutcome: true },
	);
	console.log(formatRefineOutcome(decision.body));
}
