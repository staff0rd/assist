import {
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listFirefoxProfiles } from "./listFirefoxProfiles";
import { migrateFirefoxProfile } from "./migrateFirefoxProfile";
import { profilesFixture } from "./profilesFixture";

const PROFILES_INI = profilesFixture.profiles;
const INSTALLS_INI = profilesFixture.installs;

const DEV = "CA9422711AE1A81C";
const NOW = new Date("2026-12-07T12:00:00.000Z");

describe("migrateFirefoxProfile", () => {
	let dir: string;

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "firefox-profiles-"));
		writeFileSync(join(dir, "profiles.ini"), PROFILES_INI);
		writeFileSync(join(dir, "installs.ini"), INSTALLS_INI);
	});

	afterEach(() => {
		rmSync(dir, { recursive: true, force: true });
	});

	it("backs up both files before pointing Developer Edition at the profile", () => {
		const result = migrateFirefoxProfile(dir, DEV, "Profiles/bbb.work", NOW);
		expect(result.changed).toBe(true);
		const stamp = "2026-12-07T12-00-00-000Z";
		expect(result.backups).toEqual([
			join(dir, `profiles.ini.assist-backup-${stamp}`),
			join(dir, `installs.ini.assist-backup-${stamp}`),
		]);
		expect(readFileSync(result.backups[0], "utf8")).toBe(PROFILES_INI);
		expect(readFileSync(result.backups[1], "utf8")).toBe(INSTALLS_INI);
		const profiles = readFileSync(join(dir, "profiles.ini"), "utf8");
		expect(
			listFirefoxProfiles(profiles).find((p) => p.name === "work")?.defaultFor,
		).toEqual(["2656FF1E876E9973", DEV]);
		expect(readFileSync(join(dir, "installs.ini"), "utf8")).toContain(
			`[${DEV}]\nDefault=Profiles/bbb.work\nLocked=1\n`,
		);
	});

	it("changes nothing and makes no backups when re-run", () => {
		migrateFirefoxProfile(dir, DEV, "Profiles/bbb.work", NOW);
		const before = readdirSync(dir).length;
		const profiles = readFileSync(join(dir, "profiles.ini"), "utf8");
		expect(
			migrateFirefoxProfile(dir, DEV, "Profiles/bbb.work", new Date()),
		).toEqual({ changed: false, backups: [] });
		expect(readdirSync(dir)).toHaveLength(before);
		expect(readFileSync(join(dir, "profiles.ini"), "utf8")).toBe(profiles);
	});

	it("creates installs.ini when it is missing", () => {
		rmSync(join(dir, "installs.ini"));
		const result = migrateFirefoxProfile(dir, DEV, "Profiles/bbb.work", NOW);
		expect(result.backups).toHaveLength(1);
		expect(readFileSync(join(dir, "installs.ini"), "utf8")).toContain(
			`[${DEV}]`,
		);
	});
});
