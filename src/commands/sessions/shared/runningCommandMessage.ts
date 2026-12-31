export function runningCommandMessage(
	command: string,
	preview?: string,
): string {
	return `Error: an earlier \`assist ${command}\`${preview ? ` for the preview ${preview}` : ""} was approved and is still running. This command was not run and opened no preview. Its result arrives as your next message — wait for it, then decide whether anything is left to run.`;
}
