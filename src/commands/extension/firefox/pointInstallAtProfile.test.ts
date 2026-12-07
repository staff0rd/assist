import { describe, expect, it } from "vitest";
import { listFirefoxProfiles } from "./listFirefoxProfiles";
import { iniValue } from "./iniValue";
import { parseIni } from "./parseIni";
import { pointInstallAtProfile } from "./pointInstallAtProfile";
import { profilesFixture } from "./profilesFixture";

const PROFILES_INI = profilesFixture.profiles;
const INSTALLS_INI = profilesFixture.installs;

const DEV = "CA9422711AE1A81C";
const section = (text: string, name: string) =>
	parseIni(text).find((s) => s.name === name);

describe("pointInstallAtProfile", () => {
	it("adds a locked Developer Edition install section to both files", () => {
		const next = pointInstallAtProfile(
			{ profiles: PROFILES_INI, installs: INSTALLS_INI },
			DEV,
			"Profiles/aaa.default-release",
		);
		for (const [text, name] of [
			[next.profiles, `Install${DEV}`],
			[next.installs, DEV],
		]) {
			expect(iniValue(section(text, name), "Default")).toBe(
				"Profiles/aaa.default-release",
			);
			expect(iniValue(section(text, name), "Locked")).toBe("1");
		}
		expect(
			listFirefoxProfiles(next.profiles).find((p) => p.name === "work")
				?.defaultFor,
		).toEqual(["2656FF1E876E9973"]);
	});

	it("repoints an existing install section and keeps its other keys", () => {
		const next = pointInstallAtProfile(
			{
				profiles: `${PROFILES_INI}\n[Install${DEV}]\nDefault=Profiles/zzz.dev-edition-default\nLocked=0\n`,
				installs: `${INSTALLS_INI}\n[${DEV}]\nDefault=Profiles/zzz.dev-edition-default\nExtra=x\n`,
			},
			DEV,
			"Profiles/bbb.work",
		);
		expect(
			parseIni(next.profiles).filter((s) => s.name === `Install${DEV}`),
		).toHaveLength(1);
		expect(section(next.installs, DEV)?.entries).toEqual([
			["Default", "Profiles/bbb.work"],
			["Locked", "1"],
			["Extra", "x"],
		]);
	});

	it("creates installs.ini content when the file is missing", () => {
		const next = pointInstallAtProfile(
			{ profiles: PROFILES_INI, installs: "" },
			DEV,
			"Profiles/bbb.work",
		);
		expect(next.installs).toBe(
			`[${DEV}]\nDefault=Profiles/bbb.work\nLocked=1\n`,
		);
	});

	it("keeps CRLF line endings", () => {
		const next = pointInstallAtProfile(
			{
				profiles: PROFILES_INI.replaceAll("\n", "\r\n"),
				installs: INSTALLS_INI.replaceAll("\n", "\r\n"),
			},
			DEV,
			"Profiles/bbb.work",
		);
		expect(next.profiles.replaceAll("\r\n", "")).not.toContain("\n");
		expect(next.installs).toContain("\r\n");
	});
});
