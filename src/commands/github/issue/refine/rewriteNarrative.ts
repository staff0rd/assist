import { narrativeLine } from "./narrativeLine";
import type { RefineNarrative } from "./refineStoriesSchema";
import { sameText } from "./sameText";

const SEPARATOR = String.raw`,?[ \t]*(?:\r?\n[ \t]*)?[*_]*`;
const NARRATIVE = new RegExp(
	String.raw`^([ \t]*[*_]*As )(an?)([*_]*[ \t]+)([\s\S]+?)(${SEPARATOR}I want[*_]*[ \t]+)([\s\S]+?)(${SEPARATOR}so that[*_]*[ \t]+)([\s\S]+?)([.!]?[ \t]*)$`,
	"i",
);

const value = (text: string) => text.trim().replace(/[.\s]+$/, "");

export function rewriteNarrative(
	block: string,
	narrative: RefineNarrative,
): string {
	const m = NARRATIVE.exec(block);
	if (!m) return narrativeLine(narrative);
	const keep = (current: string, next: string) =>
		sameText(current, next) ? current : value(next);
	const asAChanged = !sameText(m[4], narrative.asA);
	return [
		m[1],
		asAChanged ? article(m[2], narrative.asA) : m[2],
		m[3],
		keep(m[4], narrative.asA),
		m[5],
		keep(m[6], narrative.iWant),
		m[7],
		keep(m[8], narrative.soThat),
		m[9],
	].join("");
}

function article(original: string, asA: string): string {
	const wanted = /^[aeio]/i.test(asA.trim()) ? "an" : "a";
	if (original.toLowerCase() === wanted) return original;
	return original[0] === "A" ? `A${wanted.slice(1)}` : wanted;
}
