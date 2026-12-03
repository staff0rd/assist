import { describe, expect, it } from "vitest";
import { normaliseCriteriaEscaping } from "./normaliseCriteriaEscaping";
import { splitAcceptanceCriteria } from "./splitAcceptanceCriteria";

const section = (...lines: string[]) =>
	["## Acceptance criteria", "", ...lines, "", "## Notes", "", "<b>"].join(
		"\n",
	);

describe("normaliseCriteriaEscaping", () => {
	it("escapes bare < in criteria outside code spans", () => {
		expect(
			normaliseCriteriaEscaping(
				section("1. ranked by <<activity>>", "   2. `Map<K>` and <T>"),
			),
		).toBe(
			section(
				String.raw`1. ranked by \<\<activity>>`,
				String.raw`   2. ${"`Map<K>`"} and \<T>`,
			),
		);
	});

	it("leaves already escaped criteria byte-identical", () => {
		const body = section(String.raw`1. ranked by \<\<activity>>`, "2. plain");
		expect(normaliseCriteriaEscaping(body)).toBe(body);
	});

	it("drops the backslash from an escaped > so it round trips as >", () => {
		const body = section(String.raw`1. \<\<activity\>\>`);
		expect(splitAcceptanceCriteria(body)?.items).toEqual([
			{ text: "<<activity>>", depth: 0 },
		]);
		expect(normaliseCriteriaEscaping(body)).toBe(
			section(String.raw`1. \<\<activity>>`),
		);
	});

	it("leaves bodies without an outline-able criteria list unchanged", () => {
		for (const body of [
			"## Notes\n\n<b>",
			"## Acceptance criteria\n\n- <bullet>",
		]) {
			expect(normaliseCriteriaEscaping(body)).toBe(body);
		}
	});
});
