import { loadJson, saveJson } from "../../shared/loadJson";
import type { NewSessionSettings } from "../sessions/shared/newSessionSettingsSchema";

type Handoff = { mode: string; cwd: string; branch?: string };
export type HandoffTarget = Handoff & { sessionId: string };
type Approval = Handoff & { at: number; settings?: NewSessionSettings };

const file = "handoff-approvals.json";
// why: session ids are reused, so an unused approval must not outlive its session for long
const maxAgeMs = 60 * 60 * 1000;

/** Records that the user approved this session's handoff, with the settings they chose, while comments are still to be applied to the prompt. */
function record(
	{ sessionId, mode, cwd, branch }: HandoffTarget,
	settings: NewSessionSettings | undefined,
): void {
	saveJson(file, {
		...loadJson<Record<string, Approval>>(file),
		[sessionId]: { mode, cwd, branch, settings, at: Date.now() },
	});
}

/** Uses up this session's recorded approval, returning it only when it covers the target. */
function take({
	sessionId,
	mode,
	cwd,
	branch,
}: HandoffTarget): Approval | undefined {
	const { [sessionId]: approval, ...rest } =
		loadJson<Record<string, Approval>>(file);
	if (!approval) return undefined;
	saveJson(file, rest);
	const covers =
		approval.mode === mode &&
		approval.cwd === cwd &&
		approval.branch === branch &&
		Date.now() - approval.at < maxAgeMs;
	return covers ? approval : undefined;
}

export const handoffApprovals = { record, take };
