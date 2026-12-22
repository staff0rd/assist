/** Rules follows the selected session, so it has one key; diffs and previews are per session. */
export function panelKey(
	kind: "diff" | "preview" | "rules",
	sessionId?: string | null,
): string {
	return kind === "rules" ? kind : `${kind}:${sessionId ?? ""}`;
}
