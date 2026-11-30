const PROMISE =
	/\b(?:I['’]ll|I will|I['’]m going to|I am going to|going to|will now|next I['’]ll)\b[^.\n]{0,60}?\bdraft(?:ing)?\b/i;

const QUOTED = [
	/```[\s\S]*?(?:```|$)/g,
	/`[^`\n]*`/g,
	/"[^"\n]*"/g,
	/“[^”\n]*”/g,
	/^\s*>.*$/gm,
];

function stripQuoted(text: string): string {
	return QUOTED.reduce((rest, pattern) => rest.replace(pattern, " "), text);
}

export function findDraftPromise(text: string): string | undefined {
	return stripQuoted(text).match(PROMISE)?.[0];
}
