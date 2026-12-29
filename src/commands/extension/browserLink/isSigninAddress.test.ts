import { describe, expect, it } from "vitest";
import { isSigninAddress } from "./isSigninAddress";

describe("isSigninAddress", () => {
	it.each([
		["https://github.com/login", true],
		["https://github.com/sessions/two-factor/app", true],
		["https://login.example.com/", true],
		["https://example.com/users/sign_in", true],
		["https://example.com/oauth2/v2.0/authorize", true],
		["https://example.com/#/login?next=x", true],
		["https://github.com/", false],
		["https://example.com/authors", false],
		["https://example.com/blog/loginning", false],
		["https://example.com/docs#login", false],
	])("%s: %s", (url, expected) => {
		expect(isSigninAddress(new URL(url))).toBe(expected);
	});
});
