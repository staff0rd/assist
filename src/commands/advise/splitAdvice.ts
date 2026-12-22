import { adviceHeading } from "./adviceHeading";
import { adviceHookLimits } from "./adviceHookLimits";
import { advicePieces } from "./advicePieces";
import type { ComposedAdvice } from "./composeAdviceSections";
import { packAdvicePieces } from "./packAdvicePieces";

type SplitAdvice = { parts: string[]; omitted: number };

const wholeShare = 1 / 4;

function omittedNotice(omitted: number): string {
	return `\n\n**${omitted.toLocaleString("en-US")} characters at the end of these instructions did not fit and were not loaded.** Before starting work, write the output of \`assist advise\` to a file and read its last ${omitted.toLocaleString("en-US")} characters. Tell the user their session instructions are too long to load in full.`;
}

export function splitAdvice(
	{ markdown, sections }: ComposedAdvice,
	{ parts: maxParts, partBytes } = adviceHookLimits,
): SplitAdvice {
	let start = adviceHeading.length;
	const pieces = sections.map((section) => {
		start += 2;
		const placed = advicePieces(section, start, partBytes * wholeShare);
		start += section.text.length;
		return placed;
	});
	const packed = packAdvicePieces(pieces, partBytes);
	const left = packed[maxParts];
	const omitted = left ? markdown.length - left.start : 0;
	const loaded = packed.slice(0, maxParts);
	if (loaded.length <= 1 && !omitted)
		return { parts: loaded.map(() => markdown), omitted };
	return {
		parts: loaded.map(
			({ text }, index) =>
				`${adviceHeading}, part ${index + 1} of ${loaded.length}\n\nThe parts load separately and can arrive in any order.${omitted && index === 0 ? omittedNotice(omitted) : ""}\n\n${text.trimEnd()}`,
		),
		omitted,
	};
}
