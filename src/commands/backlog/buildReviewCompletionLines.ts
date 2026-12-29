import type { BacklogComment } from "./types";
import { explicitCompletionRuleLines } from "./explicitCompletionRuleLines";
import { yoloCompletionRuleLines } from "./yoloCompletionRuleLines";

function yoloCompletionLines(numbered: string[], rewindLine: string): string[] {
	return [
		"This session runs in yolo mode, and yolo mode is the completion instruction — read carefully:",
		...yoloCompletionRuleLines(),
		"",
		"Completion steps:",
		...numbered,
		"",
		"Precedence rules — read carefully:",
		"- Every criterion passing plus a successful commit means the work is complete. Always finish with done + phase-done; never rewind committed work as an automatic response.",
		rewindLine,
	];
}

export function buildReviewCompletionLines(
	itemId: string,
	phaseNumber: number,
	comments: BacklogComment[] = [],
	yolo = false,
): string[] {
	const steps = [
		"/commit",
		...(comments.some((comment) => comment.type === "why")
			? [
					`assist backlog delivered ${itemId} "<one plain-English line a non-developer understands: what now works for the user and its visible effect; no file, function, key or table names>"`,
				]
			: []),
		`assist backlog done ${itemId} "<summary>"`,
		`assist backlog phase-done ${itemId} ${phaseNumber} "done"`,
	];
	const rewindLine = `- Rewinding is a confirm-first exception, not the normal path. If you believe a criterion genuinely no longer fits and the work should return to an earlier phase, you must ask the user and get explicit confirmation first. Only after they confirm may you run \`assist backlog rewind ${itemId} <phase> --reason "<reason>"\`. Never rewind silently.`;
	const numbered = steps.map((step, i) => `${i + 1}. Run: ${step}`);
	if (yolo) return yoloCompletionLines(numbered, rewindLine);
	return [
		"What counts as a completion confirmation — read carefully:",
		...explicitCompletionRuleLines(),
		"",
		"Once the user gives that explicit completion instruction:",
		...numbered,
		"",
		"Precedence rules — read carefully:",
		"- An explicit completion instruction plus a successful commit means the work is complete. Always finish with done + phase-done; never rewind already-approved, committed work as an automatic response.",
		"- If the implementation has diverged from the recorded acceptance criteria but the user has approved it, the default is still to complete the item. You may optionally offer to update the acceptance criteria, but stale criteria are not a reason to rewind.",
		rewindLine,
	];
}
