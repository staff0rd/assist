export type BodyLine = { text: string; eol: string };

export function bodyLines(body: string): BodyLine[] {
	return body.split(/(?<=\n)/).map((piece) => {
		const eol = piece.endsWith("\r\n")
			? "\r\n"
			: piece.endsWith("\n")
				? "\n"
				: "";
		return { text: piece.slice(0, piece.length - eol.length), eol };
	});
}
