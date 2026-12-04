import { describe, expect, it } from "vitest";
import { resolveTimeTokens } from "./resolveTimeTokens";

const now = Date.parse("2026-01-01T12:00:00.000Z");

describe("resolveTimeTokens", () => {
	it("replaces ago and in tokens nested in objects and arrays", () => {
		expect(
			resolveTimeTokens(
				{ a: "{{ago:30m}}", b: ["{{in:2h}}", "{{ago:1d}}"], c: 3, d: "text" },
				now,
			),
		).toEqual({
			a: "2026-01-01T11:30:00.000Z",
			b: ["2026-01-01T14:00:00.000Z", "2025-12-31T12:00:00.000Z"],
			c: 3,
			d: "text",
		});
	});

	it("leaves a token embedded in other text alone", () => {
		expect(resolveTimeTokens("at {{ago:5m}}", now)).toBe("at {{ago:5m}}");
	});
});
