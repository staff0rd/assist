import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readLocalBuild } from "./readLocalBuild";

function buildDir(files: Record<string, string>): string {
	const dir = mkdtempSync(join(tmpdir(), "local-build-"));
	for (const [name, text] of Object.entries(files))
		writeFileSync(join(dir, name), text);
	return dir;
}

const STATE = JSON.stringify({ version: "0.1334.3", hash: "h", build: 2 });

describe("readLocalBuild", () => {
	it("versions the packed xpi by its release and build number", async () => {
		const dir = buildDir({
			"assist-extension.xpi": "zip",
			"assist-extension.xpi.build.json": STATE,
		});
		expect(await readLocalBuild(dir)).toEqual({
			version: "0.1334.3.2",
			xpiPath: join(dir, "assist-extension.xpi"),
		});
	});

	it("is undefined without the xpi, its build info or a directory", async () => {
		expect(
			await readLocalBuild(
				buildDir({ "assist-extension.xpi.build.json": STATE }),
			),
		).toBeUndefined();
		expect(
			await readLocalBuild(buildDir({ "assist-extension.xpi": "zip" })),
		).toBeUndefined();
		expect(await readLocalBuild(undefined)).toBeUndefined();
	});
});
