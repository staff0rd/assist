import type {
	ExecutionIdentity,
	ToolOperation,
} from "../../shared/harnessAdapters/types";
import { findRestrictedPathDeny } from "../cliHook/findRestrictedPathDeny";
import type { HookDecision } from "../cliHook/resolvePermission";
import { decideDocsGuard } from "../editHook/decideDocsGuard";
import { decideSchemaGuard } from "../editHook/decideSchemaGuard";

type Operation<K extends ToolOperation["kind"]> = Extract<
	ToolOperation,
	{ kind: K }
>;

const deny = (reason: string): HookDecision => ({
	permissionDecision: "deny",
	permissionDecisionReason: reason,
});

export async function decideFileWrite(
	operation: Operation<"fileWrite">,
	identity: ExecutionIdentity | undefined,
): Promise<HookDecision | undefined> {
	const restricted = findRestrictedPathDeny([operation.path]);
	if (restricted) return restricted;
	const reason =
		(await decideSchemaGuard(operation, identity)) ??
		(await decideDocsGuard(operation));
	return reason ? deny(reason) : undefined;
}
