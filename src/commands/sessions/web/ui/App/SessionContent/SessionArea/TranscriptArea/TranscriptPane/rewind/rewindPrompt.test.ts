import { describe, expect, it } from "vitest";
import { rewindPrompt } from "./rewindPrompt";

describe("rewindPrompt", () => {
	it.each([
		[0, "Delete this message? Claude won't see it again."],
		[
			1,
			"Delete this message and the 1 row after it? Claude won't see them again.",
		],
		[
			3,
			"Delete this message and the 3 rows after it? Claude won't see them again.",
		],
	])("words %i later rows", (later, text) => {
		expect(rewindPrompt(later)).toBe(text);
	});
});
