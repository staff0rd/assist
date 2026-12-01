import { describe, expect, it } from "vitest";
import { navigateTarget } from "./navigateTarget";

describe("navigateTarget", () => {
	it.each([
		["back", "back"],
		["forward", "forward"],
		["https://amazon.com/s?k=usb", "https://amazon.com/s?k=usb"],
		["http://localhost:3000", "http://localhost:3000/"],
		["amazon.com", "https://amazon.com/"],
	])("accepts %s", (raw, expected) => {
		expect(navigateTarget(raw)).toBe(expected);
	});

	it.each([
		"data:text/html,hi",
		"file:///etc/passwd",
		"about:blank",
		"https://",
	])("rejects %s", (raw) => {
		expect(navigateTarget(raw)).toBeUndefined();
	});
});
