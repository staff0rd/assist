import type { ComponentProps } from "react";
import { NewSessionModeError } from "../NewSessionModeError";
import { DraftFooter } from "./DraftFooter";
import { DraftNotices } from "./DraftNotices";

export function DraftActions({
	draft,
	target,
	harness,
	clickHandlers,
}: ComponentProps<typeof DraftNotices> &
	Pick<ComponentProps<typeof DraftFooter>, "clickHandlers">) {
	return (
		<>
			<NewSessionModeError error={draft.modeError} onRetry={draft.retryMode} />
			<DraftNotices draft={draft} target={target} harness={harness} />
			<DraftFooter
				draft={draft}
				targetKind={target.kind}
				clickHandlers={clickHandlers}
			/>
		</>
	);
}
