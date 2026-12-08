export const MAX_FAILURE_OUTPUT_CHARS = 8000;

export function tailOutput(
	output: string,
	maxChars = MAX_FAILURE_OUTPUT_CHARS,
): string {
	if (output.length <= maxChars) return output;
	const tail = output.slice(-maxChars);
	const lineStart = tail.indexOf("\n");
	const cutsWholeTail = lineStart === -1 || lineStart === tail.length - 1;
	const kept = cutsWholeTail ? tail : tail.slice(lineStart + 1);
	const dropped = output.length - kept.length;
	return `[${dropped} earlier characters of output omitted]\n${kept}`;
}
