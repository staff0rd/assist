import type { RefineNarrative } from "./refineStoriesSchema";

const trimEnd = (value: string) => value.trim().replace(/[.\s]+$/, "");

export function narrativeLine({ asA, iWant, soThat }: RefineNarrative): string {
	const article = /^[aeio]/i.test(asA.trim()) ? "an" : "a";
	return `As ${article} ${trimEnd(asA)}, I want ${trimEnd(iWant)}, so that ${trimEnd(soThat)}.`;
}
