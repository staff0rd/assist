import { describe, expect, it } from "vitest";
import { tailOutput } from "./tailOutput";

describe("tailOutput", () => {
	describe("when the output fits", () => {
		it("returns it unchanged", () => {
			expect(tailOutput("a\nb\n", 10)).toBe("a\nb\n");
		});
	});

	describe("when the output is too long", () => {
		it("keeps whole trailing lines and notes how much was dropped", () => {
			const output = "first line\nsecond\nFAIL summary\n";
			expect(tailOutput(output, 16)).toBe(
				"[18 earlier characters of output omitted]\nFAIL summary\n",
			);
		});

		it("keeps the raw tail when it holds no line break", () => {
			expect(tailOutput("abcdefghij", 4)).toBe(
				"[6 earlier characters of output omitted]\nghij",
			);
		});

		it("keeps the raw tail when its only line break ends it", () => {
			expect(tailOutput("abcdefghij\n", 5)).toBe(
				"[6 earlier characters of output omitted]\nghij\n",
			);
		});
	});
});
