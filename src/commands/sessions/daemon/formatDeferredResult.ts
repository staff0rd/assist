import type { DeferredResult } from "./runDeferredCommand";

export function formatDeferredResult(
	command: string,
	{ output, exitCode }: DeferredResult,
	preview?: string,
): string {
	return `\`assist ${command}\` finished with exit code ${exitCode}${preview ? ` for the preview ${preview}` : ""}:\n\n${output.trim()}`;
}
