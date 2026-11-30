import { type FileData, parseDiff } from "react-diff-view";
import { highLevelUnifiedDiff } from "../HighLevelNativeDiff/useExpandableDiff/highLevelUnifiedDiff";

export function refineBodyDiffFile(
	path: string,
	diff: string,
): FileData | undefined {
	if (!diff.trim()) return undefined;
	try {
		return parseDiff(highLevelUnifiedDiff(path, "modified", diff))[0];
	} catch {
		return undefined;
	}
}
