import { previewLabel } from "./previewLabel";

const closedPreviewPrefix = "Preview closed without a decision: ";

export function closedPreviewMessage(
	title: string,
	reason?: string,
	ref?: string,
): string {
	return `${closedPreviewPrefix}${previewLabel(title, ref)}${reason ? ` (${reason})` : ""}. It was neither approved nor rejected: do not assume approval, and do not re-run it unless the user asks.`;
}

/** The closed-preview line a command printed, if its preview was closed. */
export function closedPreviewLine(output: string): string | undefined {
	return output
		.split("\n")
		.find((line) => line.startsWith(closedPreviewPrefix))
		?.trim();
}
