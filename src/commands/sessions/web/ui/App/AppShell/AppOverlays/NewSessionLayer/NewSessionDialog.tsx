import { useDraftHarness } from "./NewSessionDialog/useDraftHarness";
import type { NewSessionLaunchers } from "./launchNewSession";
import { NewSessionFields } from "./NewSessionDialog/NewSessionFields";
import { DraftActions } from "./NewSessionDialog/DraftActions";
import { useDraftFocus } from "./NewSessionDialog/useDraftFocus";
import { useDraftRepos } from "./NewSessionDialog/useDraftRepos";
import { useDraftSubmit } from "./NewSessionDialog/useDraftSubmit";
import { LoadingFieldset } from "./NewSessionDialog/LoadingFieldset";
import type { NewSessionDraft } from "./useNewSessionDraft";
import { NewSessionDialogFrame } from "./NewSessionDialog/NewSessionDialogFrame";

export function NewSessionDialog({
	draft,
	launchers,
	onClose,
}: {
	draft: NewSessionDraft;
	launchers: NewSessionLaunchers;
	onClose: () => void;
}) {
	const focus = useDraftFocus(draft.focus, draft.setFocus);
	const { harness, harnesses, missing, model } = useDraftHarness(draft);
	const { target, cloneState } = useDraftRepos(
		draft.node,
		draft.cwd,
		draft.pin,
	);

	const { onSubmit, submitClickHandlers } = useDraftSubmit(
		draft,
		{ harness, model: model?.model },
		target,
		launchers,
		onClose,
	);

	return (
		<NewSessionDialogFrame
			onClose={onClose}
			onEntered={focus.restore}
			onSubmit={onSubmit}
		>
			<LoadingFieldset loading={draft.modePending} restoreFocus={focus.restore}>
				<NewSessionFields
					draft={draft}
					harness={harness}
					harnesses={harnesses}
					model={model}
					focus={focus}
					cloneState={cloneState}
				/>
				<DraftActions
					draft={draft}
					target={target}
					harness={{ harness, missing }}
					clickHandlers={submitClickHandlers}
				/>
			</LoadingFieldset>
		</NewSessionDialogFrame>
	);
}
