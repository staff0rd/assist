/** Names a preview to the agent the same way when it opens and when it is decided. */
export function previewLabel(title: string, ref?: string): string {
	const name = title.replace(/\s+/g, " ").trim();
	return `"${name}"${ref ? ` (ref ${ref})` : ""}`;
}
