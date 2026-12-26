/** The input's name, id, placeholder and aria-label, joined for matching hints against. */
export function inputHints(input: HTMLInputElement): string {
	return ["name", "id", "placeholder", "aria-label"]
		.map((name) => input.getAttribute(name) ?? "")
		.join(" ");
}
