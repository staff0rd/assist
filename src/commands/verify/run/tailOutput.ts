export const MAX_FAILURE_OUTPUT_CHARS = 8000;

export function tailOutput(
	output: string,
	maxChars = MAX_FAILURE_OUTPUT_CHARS,
): string {
	if (output.length <= maxChars) return output;
	const tail = output.slice(-maxChars);
	const lineStart = tail.indexOf("\n");
	const kept = lineStart === -1 ? tail : tail.slice(lineStart + 1);
	const dropped = output.length - kept.length;
	return `[${dropped} earlier characters of output omitted]\n${kept}`;
}
