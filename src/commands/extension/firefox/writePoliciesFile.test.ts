import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { writePoliciesFile } from "./writePoliciesFile";

const URL = "file:///Users/me/.assist/extension/assist-extension.xpi";

describe("writePoliciesFile", () => {
	let dir: string;
	let path: string;

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "firefox-policies-"));
		path = join(dir, "distribution", "policies.json");
	});

	afterEach(() => {
		rmSync(dir, { recursive: true, force: true });
	});

	const read = () => JSON.parse(readFileSync(path, "utf8"));

	it("creates the distribution directory and policy", () => {
		expect(writePoliciesFile(path, URL)).toBe(true);
		expect(
			read().policies.ExtensionSettings["assist@staff0rd.github.io"]
				.install_url,
		).toBe(URL);
	});

	it("merges with an existing policy", () => {
		writePoliciesFile(path, URL);
		writeFileSync(
			path,
			JSON.stringify({ policies: { DisableAppUpdate: true } }),
		);
		writePoliciesFile(path, URL);
		expect(read().policies.DisableAppUpdate).toBe(true);
		expect(
			read().policies.Preferences["xpinstall.signatures.required"],
		).toEqual({ Value: false, Status: "locked" });
	});

	it("is idempotent when re-run", () => {
		writePoliciesFile(path, URL);
		const first = readFileSync(path, "utf8");
		expect(writePoliciesFile(path, URL)).toBe(false);
		expect(readFileSync(path, "utf8")).toBe(first);
	});
});
