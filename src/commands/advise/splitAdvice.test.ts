import { describe, expect, it } from "vitest";
import { adviceHeading } from "./adviceHeading";
import { adviceHookLimits } from "./adviceHookLimits";
import type { AdviceSection } from "./AdviceSection";
import { splitAdvice } from "./splitAdvice";
import { utf8Bytes } from "./utf8Bytes";

const hookCap = 10_000;

function compose(...bodies: [title: string, body: string][]) {
	const sections = bodies.map(([title, body]): AdviceSection => ({
		title,
		source: "rules",
		scope: title,
		text: `## ${title}\n\n${body}`,
	}));
	return {
		markdown: [adviceHeading, ...sections.map(({ text }) => text)].join("\n\n"),
		sections,
	};
}

const words = (label: string, count: number) =>
	Array.from({ length: count }, (_, i) => `${label}${i}`).join(" ");

const missing = (parts: string[], expected: string) => {
	const received = new Set(parts.join(" ").split(/\s+/));
	return expected
		.trim()
		.split(/\s+/)
		.filter((word) => !received.has(word));
};

describe("splitAdvice", () => {
	it("sends advice that fits one hook unchanged", () => {
		const composed = compose(["A", "short"], ["B", "also short"]);
		expect(splitAdvice(composed)).toEqual({
			parts: [composed.markdown],
			omitted: 0,
		});
	});

	it("has no parts when nothing is composed", () => {
		expect(splitAdvice({ markdown: "", sections: [] })).toEqual({
			parts: [],
			omitted: 0,
		});
	});

	it("keeps short sections whole and labels every part", () => {
		const bodies = Array.from({ length: 12 }, (_, i): [string, string] => [
			`S${i}`,
			words(`s${i}w`, 250),
		]);
		const { parts, omitted } = splitAdvice(compose(...bodies));

		expect(omitted).toBe(0);
		expect(parts.length).toBeGreaterThan(1);
		for (const [index, part] of parts.entries()) {
			expect(part).toContain(
				`${adviceHeading}, part ${index + 1} of ${parts.length}\n`,
			);
			expect(utf8Bytes(part)).toBeLessThan(hookCap);
		}
		for (const [title, body] of bodies)
			expect(
				parts.filter((part) => part.includes(`## ${title}\n\n${body}`)),
			).toHaveLength(1);
	});

	it("splits an over-long rule list between rules under a repeated heading", () => {
		const rules = Array.from(
			{ length: 60 },
			(_, i) => `- **Rule ${i}** — ${words(`r${i}w`, 40)}`,
		);
		const { parts } = splitAdvice(compose(["Your rules", rules.join("\n")]));

		expect(parts.length).toBeGreaterThan(1);
		for (const part of parts.slice(1))
			expect(part).toMatch(/## Your rules \(continued\)\n\n- \*\*Rule \d+\*\*/);
		for (const rule of rules)
			expect(parts.filter((part) => part.includes(rule))).toHaveLength(1);
	});

	it("repeats a rule's title where that one rule runs into the next part", () => {
		const text = `- **Long rule** — ${words("w", 3000)}`;
		const { parts } = splitAdvice(compose(["Your rules", text]));

		expect(parts[1]).toContain(
			"## Your rules (continued)\n\n- **Long rule** (continued) — w",
		);
		expect(missing(parts, text)).toEqual([]);
	});

	it.each([2_000, 2_600, 5_000, 45_000])(
		"carries 45,000 chars made of %i-char sections",
		(size) => {
			const count = Math.ceil(45_000 / size);
			const bodies = Array.from({ length: count }, (_, i): [string, string] => [
				`S${i}`,
				words(`s${i}w`, size).slice(0, size),
			]);
			const composed = compose(...bodies);
			const { parts, omitted } = splitAdvice(composed);

			expect(omitted).toBe(0);
			for (const [, body] of bodies) expect(missing(parts, body)).toEqual([]);
			for (const part of parts) expect(utf8Bytes(part)).toBeLessThan(hookCap);
		},
	);

	it("measures bytes, so non-ASCII text stays under the cap", () => {
		const { parts } = splitAdvice(compose(["Wide", "漢字".repeat(5_000)]));
		for (const part of parts) {
			expect(utf8Bytes(part)).toBeLessThan(hookCap);
			expect(part).not.toContain("\uFFFD");
		}
	});

	it("tells the agent and counts what is left out past the last part", () => {
		const composed = compose(["Big", words("w", 20_000)]);
		const { parts, omitted } = splitAdvice(composed);

		expect(parts).toHaveLength(adviceHookLimits.parts);
		expect(omitted).toBeGreaterThan(0);
		expect(parts[0]).toContain(
			`${omitted.toLocaleString("en-US")} characters at the end of these instructions did not fit`,
		);
		for (const part of parts) expect(utf8Bytes(part)).toBeLessThan(hookCap);
		const [next] = composed.markdown.slice(-omitted).split(" ");
		expect(missing(parts, `${next}`)).toEqual([next]);
	});
});
