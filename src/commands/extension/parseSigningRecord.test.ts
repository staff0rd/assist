import { describe, expect, it } from "vitest";
import { parseSigningRecord } from "./parseSigningRecord";

describe("parseSigningRecord", () => {
	it("reads a valid record", () => {
		expect(parseSigningRecord('{"version":"1.2.0","state":"failed"}')).toEqual({
			version: "1.2.0",
			state: "failed",
		});
	});

	it("rejects malformed records", () => {
		expect(parseSigningRecord("not json")).toBeUndefined();
		expect(
			parseSigningRecord('{"version":"x","state":"failed"}'),
		).toBeUndefined();
		expect(
			parseSigningRecord('{"version":"1.2.0","state":"odd"}'),
		).toBeUndefined();
	});
});
