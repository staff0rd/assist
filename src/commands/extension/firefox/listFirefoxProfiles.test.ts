import { describe, expect, it } from "vitest";
import { listFirefoxProfiles } from "./listFirefoxProfiles";
import { profilesFixture } from "./profilesFixture";

const PROFILES_INI = profilesFixture.profiles;

describe("listFirefoxProfiles", () => {
	it("lists profiles with the installs each is default for", () => {
		expect(listFirefoxProfiles(PROFILES_INI)).toEqual([
			{
				name: "default-release",
				path: "Profiles/aaa.default-release",
				defaultFor: [],
			},
			{
				name: "work",
				path: "Profiles/bbb.work",
				defaultFor: ["2656FF1E876E9973"],
			},
		]);
	});

	it("reads CRLF files", () => {
		expect(
			listFirefoxProfiles(PROFILES_INI.replaceAll("\n", "\r\n")).map(
				(profile) => profile.name,
			),
		).toEqual(["default-release", "work"]);
	});
});
