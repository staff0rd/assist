/* why: Claude writes each summary section as a numbered line with its body
 * indented under it, which markdown would join into one list paragraph. */
export function summaryMarkdown(text: string): string {
	return text.replace(
		/^(\d+\. .+?):?[ \t]*\n(?= {3})/gm,
		(_, title: string) => `\n#### ${title}\n\n`,
	);
}
