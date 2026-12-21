import type { HookDecision } from "./resolvePermission";

export function findSlackUnfurlDeny(
	unfurlFlags: string[],
): HookDecision | undefined {
	if (unfurlFlags.length === 0) return undefined;
	const flags = unfurlFlags.join(" and ");
	return {
		permissionDecision: "deny",
		permissionDecisionReason: `Slack posts from assist must not show link previews. Resend the same message without ${flags} (omit ${unfurlFlags.length > 1 ? "them" : "it"} or set ${unfurlFlags.length > 1 ? "them" : "it"} to false).`,
	};
}
