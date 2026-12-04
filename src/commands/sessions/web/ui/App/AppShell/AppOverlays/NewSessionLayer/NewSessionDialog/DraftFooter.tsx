import type { NewSessionDraft } from "../useNewSessionDraft";
import { NewSessionFooter } from "./NewSessionFooter";
import type { FooterProps } from "./NewSessionFooter/SubmitButton";
import { useSubmitLabel } from "./useSubmitLabel";

export function DraftFooter({
	draft,
	targetKind,
	clickHandlers,
}: {
	draft: NewSessionDraft;
	targetKind: string;
	clickHandlers: FooterProps["clickHandlers"];
}) {
	return (
		<NewSessionFooter
			submitLabel={useSubmitLabel(targetKind, draft.mode)}
			clickHandlers={clickHandlers}
			disabled={targetKind === "blocked"}
			loading={draft.modePending}
		/>
	);
}
