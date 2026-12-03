import { CommentPopover } from "../App/CommentPopover";
import type { useCriterionComment } from "./useCriterionComment";

export function CriterionCommentPopover({
	comment,
	unavailable,
}: {
	comment: ReturnType<typeof useCriterionComment>;
	unavailable: string | undefined;
}) {
	return (
		<CommentPopover
			pending={comment.pending}
			cwd={undefined}
			path=""
			unavailable={unavailable}
			onAdd={comment.onSend}
			onAddRule={undefined}
			onCancel={comment.onCancel}
		/>
	);
}
