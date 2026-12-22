import { adviceHookPayload } from "../advise/adviceHookPayload";
import type { HookDecision } from "../cliHook/resolvePermission";
import type { ParsedInput } from "./parseCodexHookInput";

export function outputFor(
	input: ParsedInput,
	decision: HookDecision | undefined,
	part: number | undefined,
) {
	if (input.event === "SessionStart")
		return adviceHookPayload(input.cwd ?? process.cwd(), part);
	if (!decision) return undefined;
	if (input.event === "PermissionRequest")
		return permissionRequestOutput(decision);
	return preToolUseOutput(decision);
}

function permissionRequestOutput(decision: HookDecision) {
	return {
		hookSpecificOutput: {
			hookEventName: "PermissionRequest",
			decision: {
				behavior: decision.permissionDecision === "allow" ? "allow" : "deny",
				message: decision.permissionDecisionReason,
			},
		},
	};
}

function preToolUseOutput(decision: HookDecision) {
	if (decision.permissionDecision === "allow") return undefined;
	return {
		hookSpecificOutput: {
			hookEventName: "PreToolUse",
			permissionDecision: "deny",
			permissionDecisionReason: decision.permissionDecisionReason,
		},
	};
}
