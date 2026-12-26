import {
	reportVerifyProblems,
	verifySection,
} from "../commands/verify/reportVerifyProblems";
import { docsPaths } from "./docsPaths";
import { findCalloutProblems } from "./findCalloutProblems";
import { loadDocsPages } from "./loadDocsPages";

export function docsCallouts(): never {
	const pages = loadDocsPages(docsPaths.pagesDir);
	const { unclosed, trailingText } = findCalloutProblems(pages);
	reportVerifyProblems(
		[
			verifySection(
				"Callout boxes that are never closed (end each with a line holding only its colons; a box holding other boxes needs more colons than they have)",
				unclosed,
			),
			verifySection(
				"Closing ::: lines with text after them (put the text on its own line below)",
				trailingText,
			),
		],
		`Every callout box in ${pages.length} docs pages is closed.`,
	);
}

docsCallouts();
