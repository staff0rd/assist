import { phrases } from "./pageFailure";

export function knownPhrases(text: string) {
	const normal = text
		.toLowerCase()
		.replaceAll("’", "'")
		.replace(/\s+/g, " ")
		.replace(
			/please wait while we verify you(?: are|'re) (?:a )?human/g,
			"please wait while we verify",
		);
	return phrases.filter((p) => normal.includes(p)).slice(0, 8);
}
