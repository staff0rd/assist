import { type FormEvent, type MouseEvent, useRef } from "react";
import type { NewSessionLaunchers } from "../launchNewSession";
import type { NewSessionDraft } from "../useNewSessionDraft";
import {
	type HarnessLaunch,
	type SubmitFlags,
	submitDraft,
} from "./useDraftSubmit/submitDraft";
import type { DraftTarget } from "./useDraftRepos";
import { submitFlagsFor } from "./useDraftSubmit/submitFlagsFor";
import { useQueuedSubmit } from "./useDraftSubmit/useQueuedSubmit";
import { withMacCtrlClick } from "../../../../withMacCtrlClick";

export function useDraftSubmit(
	draft: NewSessionDraft,
	harness: HarnessLaunch,
	target: DraftTarget,
	launchers: NewSessionLaunchers,
	onClose: () => void,
) {
	const clicked = useRef<SubmitFlags>({});
	const requestSubmit = useQueuedSubmit(draft, (flags) => {
		if (submitDraft(draft, harness, target, launchers, flags)) onClose();
	});
	return {
		onSubmit: (e: FormEvent) => {
			e.preventDefault();
			const flags = clicked.current;
			clicked.current = {};
			requestSubmit(flags);
		},
		submitClickHandlers: withMacCtrlClick(
			(e: MouseEvent<HTMLButtonElement>) => {
				clicked.current = submitFlagsFor(e);
				if (e.type === "contextmenu") e.currentTarget.form?.requestSubmit();
			},
		),
	};
}
