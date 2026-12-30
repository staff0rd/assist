import { sessionFeature } from "../../../../../../../../../shared/harnessAdapters/harnessFeatures";
import type { Unavailability } from "../../../../../../../../../shared/harnessAdapters/types";
import type { HarnessKind } from "../../../../../../../../../shared/harnesses";
import { useHarnessAnswer } from "../../../../../useHarnessAnswer";
import { harnessFeatureFor, type NewSessionMode } from "../newSessionModes";
import { harnessChoices } from "./harnessChoices";

/** The wanted harness, when the node has said it cannot run it and another runs instead. */
export type MissingHarness = {
	harness: HarnessKind;
	reasons: Unavailability[];
};

export function useSessionHarness(
	node: string | undefined,
	drafted: HarnessKind,
	mode: NewSessionMode,
): {
	harness: HarnessKind;
	harnesses: HarnessKind[];
	missing: MissingHarness | undefined;
} {
	const { capabilities, answered } = useHarnessAnswer(node);
	const featureId = harnessFeatureFor(mode) ?? sessionFeature.id;
	const harnesses = harnessChoices(capabilities, featureId);
	if (harnesses.includes(drafted))
		return { harness: drafted, harnesses, missing: undefined };
	const feature = answered ? capabilities.features[featureId] : undefined;
	const resolution = feature?.[drafted];
	return {
		harness: harnesses[0],
		harnesses,
		missing: feature && {
			harness: drafted,
			reasons:
				resolution?.available === false ? (resolution.reasons ?? []) : [],
		},
	};
}
