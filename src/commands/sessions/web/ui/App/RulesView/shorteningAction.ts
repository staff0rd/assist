import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import type { SuggestShortening } from "./SuggestShorteningButton";
import type { RuleComments } from "./useRuleComments";

export function shorteningAction(
	{ onSuggestShortening, shorteningUnavailable }: RuleComments,
	payload: AdvicePayload,
): SuggestShortening {
	return {
		onSuggest: onSuggestShortening && (() => onSuggestShortening(payload)),
		unavailable: shorteningUnavailable,
	};
}
