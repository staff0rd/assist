const WORDS = /\s+|[\p{L}\p{N}’'-]+|[^\s\p{L}\p{N}]/gu;

type Word = { word: string; blank: boolean; index: number };

/** The words, spaces and punctuation marks of a text, in order. */
export function splitWords(text: string): Word[] {
	return Array.from(text.matchAll(WORDS), ({ 0: word, index }) => ({
		word,
		blank: word.trim() === "",
		index,
	}));
}
