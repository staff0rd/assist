import { inlineTokens } from "../diffMarkdown/markReworded/inlineTokens";
import { wordHunks } from "../../../../../shared/wordDiff/wordHunks";

type CriterionWords = { kind: "same" | "del" | "ins"; text: string };

const tokensOf = (text: string) =>
	inlineTokens([document.createTextNode(text)]);

const offsetOf = (tokens: { start: number }[], index: number, text: string) =>
	tokens[index]?.start ?? text.length;

/** The current text in runs, with the words that differ from the old text. */
export function criterionWords(was: string, now: string): CriterionWords[] {
	const before = tokensOf(was);
	const after = tokensOf(now);
	const words: CriterionWords[] = [];
	const add = (kind: CriterionWords["kind"], text: string) => {
		if (text !== "") words.push({ kind, text });
	};
	let done = 0;
	for (const hunk of wordHunks(before, after)) {
		const start = offsetOf(after, hunk.newStart, now);
		const end = offsetOf(after, hunk.newEnd, now);
		add("same", now.slice(done, start));
		add(
			"del",
			was.slice(
				offsetOf(before, hunk.oldStart, was),
				offsetOf(before, hunk.oldEnd, was),
			),
		);
		const inserted = now.slice(start, end);
		add(inserted.trim() === "" ? "same" : "ins", inserted);
		done = end;
	}
	add("same", now.slice(done));
	return words;
}
