import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import type { SuggestShortening } from "./SuggestShorteningButton";
import type { ShorteningLauncher } from "./useShorteningLauncher";

export function shorteningAction(
	launch: ShorteningLauncher,
	payload: AdvicePayload,
): SuggestShortening {
	return {
		onSuggest: launch && (() => launch(payload)),
		unavailable: launch ? undefined : "Select a repo to suggest shortening.",
	};
}
