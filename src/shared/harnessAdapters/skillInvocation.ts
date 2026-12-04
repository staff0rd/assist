import { codexSkillPrompt } from "../codexSkillPrompt";
import type { HarnessKind } from "../harnesses";
import { buildSlashCommand } from "./buildSlashCommand";

/** The prompt that invokes a synced skill when typed into a live session. */
export function skillInvocation(
	harness: HarnessKind | undefined,
	skill: string,
	args: string,
): string {
	return harness === "codex"
		? codexSkillPrompt(skill, args.trim())
		: buildSlashCommand(skill, args);
}
