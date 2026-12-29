import { describe, expect, it } from "vitest";
import { signinVerdict } from "./signinVerdict";
import type { SigninField } from "./types";

describe("signinVerdict", () => {
	it.each([
		[["username", "password"], [], { outcome: "signed-in" }],
		[["username", "password"], ["username"], { outcome: "signed-in" }],
		[["username", "password"], ["username", "password"], undefined],
		[["username", "password"], ["code"], { outcome: "next", fields: ["code"] }],
		[
			["username"],
			["username", "password"],
			{ outcome: "next", fields: ["password"] },
		],
		[["username"], ["username"], undefined],
		[["username"], [], { outcome: "unclear" }],
		[["code"], ["code"], undefined],
		[["code"], [], { outcome: "signed-in" }],
	] as [SigninField[], SigninField[], unknown][])(
		"after sending %j, a page showing %j means %j",
		(sent, shown, verdict) => {
			expect(signinVerdict(sent, shown)).toEqual(verdict);
		},
	);
});
