import { RefineRemoval } from "./RefineRemoval";
import type { RefineStoryActions } from "./RefineStoryActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineStoryHeader } from "./RefineStoryHeader";

export function RefineStoryTop({
	story,
	editing,
	pushing,
	actions,
	onToggleEdit,
	onPush,
}: {
	story: RefineStoryDraft;
	editing: boolean;
	pushing: boolean;
	actions: RefineStoryActions;
	onToggleEdit: () => void;
	onPush: () => void;
}) {
	return (
		<>
			<RefineStoryHeader
				story={story}
				editing={editing}
				pushing={pushing}
				onToggleEdit={onToggleEdit}
				onPush={onPush}
				onRemove={actions.remove}
			/>
			<RefineRemoval
				story={story}
				busy={pushing}
				onClose={actions.close}
				onKeep={actions.keep}
			/>
		</>
	);
}
