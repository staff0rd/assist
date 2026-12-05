import { isDocsRefreshItem } from "../../../isDocsRefreshItem";
import type { BacklogItem } from "../types";
import { ActivitySection } from "./ActivitySection";
import { CommentsSection } from "./CommentsSection";
import { DocsRefreshSection } from "./DocsRefreshSection";
import { PlanSection } from "./PlanSection";

export type ItemRelationsProps = {
	item: BacklogItem;
	onRewind?: () => Promise<void>;
	onCommentDeleted?: () => Promise<void>;
};

export function ItemRelations({
	item,
	onRewind,
	onCommentDeleted,
}: ItemRelationsProps) {
	return (
		<>
			{item.docsRefreshFor && (
				<DocsRefreshSection stories={item.docsRefreshFor} />
			)}
			{item.plan && (
				<PlanSection
					phases={item.plan}
					manualChecks={item.manualChecks}
					currentPhase={item.currentPhase}
					runs={item}
					itemId={item.id}
					usage={item.phaseUsage}
					sessions={item.phaseSessions}
					onRewind={onRewind}
					skipsReview={isDocsRefreshItem(item)}
				/>
			)}
			<ActivitySection
				gitRefs={item.gitRefs ?? []}
				conversations={item.conversations}
			/>
			{item.comments && (
				<CommentsSection
					comments={item.comments}
					itemId={item.id}
					onCommentDeleted={onCommentDeleted}
				/>
			)}
		</>
	);
}
