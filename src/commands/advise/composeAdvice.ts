import type { AdviceContext } from "./AdviceContext";
import { composeAdviceSections } from "./composeAdviceSections";
import { loadAdviceFragments } from "./loadAdviceFragments";
import type { AdviceFragment } from "./parseAdviceFragment";

export function composeAdvice(
	context: AdviceContext,
	fragments: AdviceFragment[] = loadAdviceFragments(),
): string {
	return composeAdviceSections(context, fragments).markdown;
}
