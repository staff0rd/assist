import { describe, expect, it } from "vitest";
import { signinVerdict } from "./signinVerdict";
import type { SigninField, SigninPage } from "./types";

const origin = "https://github.com";

type Shown = Partial<SigninPage> & { fields: SigninField[] };

function verdict(sent: SigninField[], shown: Shown, usernameBoxes = ["start"]) {
	const page = { origin, host: "github.com", midway: false, ...shown };
	const { outcome, settled } = signinVerdict(
		{ sent, origin, usernameBoxes },
		page,
	);
	const asks = "fields" in outcome ? ` ${outcome.fields.join("+")}` : "";
	return `${outcome.outcome}${asks}${settled ? "" : " so far"}`;
}

const both: SigninField[] = ["username", "password"];

describe("signinVerdict", () => {
	it.each([
		[both, [], "signed-in"],
		[both, ["username"], "signed-in"],
		[both, both, "refused password so far"],
		[both, ["code"], "next code"],
		[["username"], both, "next password"],
		[["username"], ["code"], "next code"],
		[["username"], ["username"], "refused username so far"],
		[["username"], [], "unclear so far"],
		[["code"], ["code"], "refused code so far"],
		[["code"], ["username", "code"], "refused code so far"],
		[["code"], [], "signed-in"],
	] as [SigninField[], SigninField[], string][])(
		"after sending %j, a page showing %j means %s",
		(sent, fields, means) => {
			expect(verdict(sent, { fields })).toBe(means);
		},
	);

	it("takes the return of the username page for a refusal", () => {
		const back: Shown = { fields: ["username"], usernameBox: "start" };
		expect(verdict(["password"], back)).toBe("refused username so far");
		expect(verdict(["password"], back, [])).toBe("signed-in");
	});

	it("does not call a page that still reads like a sign-in signed in", () => {
		expect(verdict(both, { fields: [], midway: true })).toBe("unclear so far");
	});

	it("asks for everything again on another site", () => {
		const elsewhere = { origin: "https://sso.example" };
		expect(verdict(both, { fields: both, ...elsewhere })).toBe(
			"next username+password",
		);
		expect(verdict(["username"], { fields: ["username"], ...elsewhere })).toBe(
			"next username",
		);
		expect(verdict(both, { fields: ["username"], ...elsewhere })).toBe(
			"signed-in",
		);
	});
});
