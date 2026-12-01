const indentOf = (text: string) => /^[ \t]*/.exec(text)?.[0].length ?? 0;

export const contentColumn = (text: string, m: RegExpExecArray) =>
	m[6] === undefined ? text.trimEnd().length + 1 : text.length - m[6].length;

export function continuationText(text: string, column: number) {
	const relative = Math.max(0, indentOf(text) - column);
	return `${" ".repeat(relative)}${text.trim()}`;
}
