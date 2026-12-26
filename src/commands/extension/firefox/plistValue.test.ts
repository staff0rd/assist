import { describe, expect, it } from "vitest";
import { plistValue } from "./plistValue";

describe("plistValue", () => {
	it("writes scalars with their plist types", () => {
		expect(plistValue("")).toBe("<string></string>");
		expect(plistValue(true)).toBe("<true/>");
		expect(plistValue(false)).toBe("<false/>");
		expect(plistValue(3)).toBe("<integer>3</integer>");
		expect(plistValue(1.5)).toBe("<real>1.5</real>");
	});

	it("nests dicts and arrays and escapes XML", () => {
		expect(plistValue({ "a&b": ["<x>"], c: { d: false } })).toBe(
			"<dict><key>a&amp;b</key><array><string>&lt;x&gt;</string></array><key>c</key><dict><key>d</key><false/></dict></dict>",
		);
	});

	it("refuses a value a plist cannot hold", () => {
		expect(() => plistValue(null)).toThrow(/cannot write null/);
	});
});
