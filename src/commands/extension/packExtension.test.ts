import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectPlatform } from "../../lib/detectPlatform";
import { localXpiPath } from "./localXpiPath";
import { firefoxPolicies } from "./firefox/firefoxPolicies";
import { packExtension } from "./packExtension";

vi.mock("../../lib/detectPlatform", () => ({ detectPlatform: vi.fn() }));

const detectPlatformMock = vi.mocked(detectPlatform);

function zipEntries(zip: Buffer): Map<string, string> {
	const entries = new Map<string, string>();
	let offset = 0;
	while (zip.readUInt32LE(offset) === 0x04034b50) {
		const size = zip.readUInt32LE(offset + 18);
		const nameLength = zip.readUInt16LE(offset + 26);
		const nameStart = offset + 30;
		const dataStart = nameStart + nameLength;
		const name = zip.subarray(nameStart, dataStart).toString();
		const data = inflateRawSync(zip.subarray(dataStart, dataStart + size));
		entries.set(name, data.toString());
		offset = dataStart + size;
	}
	return entries;
}

describe("packExtension", () => {
	let dir: string;
	let source: string;
	let xpiPath: string;

	beforeEach(() => {
		detectPlatformMock.mockReturnValue("macos");
		dir = mkdtempSync(join(tmpdir(), "pack-extension-"));
		source = join(dir, "source");
		xpiPath = join(dir, "out", "assist-extension.xpi");
		mkdirSync(join(source, "icons"), { recursive: true });
		writeFileSync(
			join(source, "manifest.json"),
			JSON.stringify({ manifest_version: 3, version: "1.0.0" }),
		);
		writeFileSync(join(source, "icons", "icon.svg"), "<svg/>");
	});

	afterEach(() => {
		rmSync(dir, { recursive: true, force: true });
	});

	function pack() {
		return packExtension({
			source,
			xpiPath,
			version: "0.1325.0",
			staging: join(dir, "staging"),
		});
	}

	it("defaults the xpi to ~/.assist/extension/assist-extension.xpi", () => {
		expect(localXpiPath()).toMatch(
			/[/\\]\.assist[/\\]extension[/\\]assist-extension\.xpi$/,
		);
	});

	it("writes the xpi and returns its path", async () => {
		expect(await pack()).toBe(xpiPath);
		expect(readFileSync(xpiPath).length).toBeGreaterThan(0);
	});

	const packedManifest = () =>
		JSON.parse(zipEntries(readFileSync(xpiPath)).get("manifest.json") ?? "{}");
	const packedVersion = () => packedManifest().version;

	it("packs the shipped manifest with no update URL, under the id the Developer Edition policy installs, across updates", async () => {
		const policy = firefoxPolicies({}, "file:///assist-extension.xpi");
		const shipped = readFileSync("extension/manifest.json");
		writeFileSync(join(source, "manifest.json"), shipped);
		for (const build of [1, 2]) {
			writeFileSync(join(source, "icons", "icon.svg"), `<svg ${build}/>`);
			await pack();
			const { version, browser_specific_settings } = packedManifest();
			expect(version).toBe(`0.1325.0.${build}`);
			expect(browser_specific_settings.gecko).not.toHaveProperty("update_url");
			expect(browser_specific_settings.gecko.id).toBe(
				"assist@staff0rd.github.io",
			);
			expect(policy.ExtensionSettings).toHaveProperty([
				browser_specific_settings.gecko.id,
			]);
		}
	});

	it("stamps the version and a build number into the packed manifest", async () => {
		await pack();
		expect(packedVersion()).toBe("0.1325.0.1");
	});

	it("bumps the build number when the packed content changes", async () => {
		await pack();
		writeFileSync(join(source, "icons", "icon.svg"), "<svg changed/>");
		await pack();
		expect(packedVersion()).toBe("0.1325.0.2");
	});

	it("restarts the build number for a new release version", async () => {
		await pack();
		writeFileSync(join(source, "icons", "icon.svg"), "<svg changed/>");
		await pack();
		await packExtension({
			source,
			xpiPath,
			version: "0.1326.0",
			staging: join(dir, "staging"),
		});
		expect(packedVersion()).toBe("0.1326.0.1");
	});

	it("packs nested files with forward-slash paths", async () => {
		await pack();
		const entries = zipEntries(readFileSync(xpiPath));
		expect(entries.get("icons/icon.svg")).toBe("<svg/>");
	});

	it("packs the permissions the source manifest declares", async () => {
		const shipped = JSON.parse(readFileSync("extension/manifest.json", "utf8"));
		writeFileSync(join(source, "manifest.json"), JSON.stringify(shipped));
		await pack();
		const packed = JSON.parse(
			zipEntries(readFileSync(xpiPath)).get("manifest.json") ?? "{}",
		);
		expect(packed.host_permissions).toEqual(["<all_urls>"]);
		expect(packed).not.toHaveProperty("optional_host_permissions");
		expect(packed.optional_permissions).toEqual(["userScripts"]);
	});

	it("produces the same bytes when re-packed", async () => {
		await pack();
		const first = readFileSync(xpiPath);
		await pack();
		expect(readFileSync(xpiPath).equals(first)).toBe(true);
	});

	it("skips packing under WSL", async () => {
		detectPlatformMock.mockReturnValue("wsl");
		expect(await pack()).toBeUndefined();
		expect(() => readFileSync(xpiPath)).toThrow();
	});
});
