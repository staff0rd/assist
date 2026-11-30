const normalise = (value: string) =>
	value
		.replace(/\s+/g, " ")
		.trim()
		.replace(/[.,]+$/, "");

export function sameText(a: string, b: string): boolean {
	return normalise(a) === normalise(b);
}
