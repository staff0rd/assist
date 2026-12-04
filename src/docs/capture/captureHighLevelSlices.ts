import { listHighLevelHunks } from "../../commands/review/highLevel/listHighLevelHunks";
import { resolveHighLevelSlices } from "../../commands/review/highLevel/resolveHighLevelSlices";
import type {
	HighLevelFile,
	HighLevelSliceSet,
	HighLevelTestFile,
} from "../../commands/review/highLevel/types";
import type { CaptureHighLevelReviewStep } from "../captureSetupStepSchema";

export function captureHighLevelSlices(
	step: CaptureHighLevelReviewStep,
	files: HighLevelFile[],
	tests: HighLevelTestFile[],
): HighLevelSliceSet | undefined {
	if (!step.slices) return undefined;
	const { warnings, ...set } = resolveHighLevelSlices(
		{
			slices: step.slices,
			manualTesting: step.manualTesting ?? { setup: [], steps: [] },
			...(step.tests ? { tests: step.tests } : {}),
		},
		listHighLevelHunks(files),
		tests,
	);
	if (warnings.length > 0) throw new Error(warnings.join("\n"));
	return set;
}
