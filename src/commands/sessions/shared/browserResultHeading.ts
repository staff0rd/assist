/** What the transcript shows of a delivered browser command, whose output can be a whole page; undefined for any other message. */
export function browserResultHeading(text: string): string | undefined {
	return /^(`assist browser[^`]*` finished with exit code \d+):\n/.exec(
		text,
	)?.[1];
}
