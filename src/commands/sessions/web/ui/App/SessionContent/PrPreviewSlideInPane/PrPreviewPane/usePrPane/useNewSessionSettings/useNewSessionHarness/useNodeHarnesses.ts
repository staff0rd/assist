import { useEffect, useState } from "react";
import type { HarnessKind } from "../../../../../../../../../../../shared/harnesses";
import type { NewSessionDetails } from "../../../../../../../../../shared/newSessionDetailsSchema";
import { reportCaughtError } from "../../../../../../../clientFailures/reportCaughtError";
import { fetchHarnessCapabilities } from "../../../../../../../fetchHarnessCapabilities";
import type { HarnessCapabilities } from "../../../../../../../parseHarnessCapabilities";
import { harnessChoices } from "../../../../../../AppShell/AppOverlays/NewSessionLayer/NewSessionDialog/harnessChoices";
import { newSessionModes } from "../../../../../../AppShell/AppOverlays/NewSessionLayer/newSessionModes";

/** The harnesses that can run a session type on a node, empty until that node has answered; asks nothing without a type. */
export function useNodeHarnesses(
	node: string | undefined,
	type: NewSessionDetails["type"] | undefined,
): HarnessKind[] {
	// why: keyed by node, so another node's answer is never offered for this one
	const [answers, setAnswers] = useState<Record<string, HarnessCapabilities>>(
		{},
	);
	const key = node ?? "";
	const enabled = type !== undefined;

	useEffect(() => {
		if (!enabled) return;
		let cancelled = false;
		fetchHarnessCapabilities(node).then(
			(answer) => {
				if (!cancelled) setAnswers((known) => ({ ...known, [key]: answer }));
			},
			(error) => reportCaughtError(error, "harness capabilities"),
		);
		return () => {
			cancelled = true;
		};
	}, [enabled, node, key]);

	const answer = answers[key];
	if (!type || !answer) return [];
	const { harnessFeature } = newSessionModes[type];
	return answer.features[harnessFeature]
		? harnessChoices(answer, harnessFeature)
		: [];
}
