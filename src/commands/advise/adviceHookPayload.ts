import { adviceContextFor } from "./adviceContextFor";
import { composeAdviceSections } from "./composeAdviceSections";
import { splitAdvice } from "./splitAdvice";

type AdviceHookPayload = {
	hookSpecificOutput: {
		hookEventName: "SessionStart";
		additionalContext: string;
	};
};

export function adviceHookPayload(
	cwd: string,
	part?: number,
): AdviceHookPayload | undefined {
	const composed = composeAdviceSections(adviceContextFor(cwd));
	const markdown =
		part === undefined
			? composed.markdown
			: splitAdvice(composed).parts[part - 1];
	if (!markdown) return undefined;
	return {
		hookSpecificOutput: {
			hookEventName: "SessionStart",
			additionalContext: markdown,
		},
	};
}
