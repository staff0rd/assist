import { loadJson, saveJson } from "../../shared/loadJson";

type HandoffTarget = { sessionId: string; mode: string; cwd: string };
type Approval = { mode: string; cwd: string; at: number };

const file = "handoff-approvals.json";
// why: session ids are reused, so an unused approval must not outlive its session for long
const maxAgeMs = 60 * 60 * 1000;

/** Records that the user approved this session's handoff with comments still to be applied to the prompt. */
function record({ sessionId, mode, cwd }: HandoffTarget): void {
	saveJson(file, {
		...loadJson<Record<string, Approval>>(file),
		[sessionId]: { mode, cwd, at: Date.now() },
	});
}

/** Uses up this session's recorded approval, returning whether it covers the target. */
function take({ sessionId, mode, cwd }: HandoffTarget): boolean {
	const { [sessionId]: approval, ...rest } =
		loadJson<Record<string, Approval>>(file);
	if (!approval) return false;
	saveJson(file, rest);
	return (
		approval.mode === mode &&
		approval.cwd === cwd &&
		Date.now() - approval.at < maxAgeMs
	);
}

export const handoffApprovals = { record, take };
