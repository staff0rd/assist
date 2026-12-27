import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const WORKFLOWS = ".github/workflows";

const read = (name: string) => readFileSync(join(WORKFLOWS, name), "utf8");

type Workflow = {
	jobs: Record<string, { needs?: string | string[]; uses?: string }>;
};

describe("release workflow", () => {
	it("needs no secret beyond the built-in GITHUB_TOKEN", () => {
		const secrets = [...read("release.yml").matchAll(/secrets\.(\w+)/g)].map(
			([, name]) => name,
		);
		expect([...new Set(secrets)]).toEqual(["GITHUB_TOKEN"]);
	});

	it("runs one release job that waits on no other job", () => {
		const { jobs } = parse(read("release.yml")) as Workflow;
		expect(Object.keys(jobs)).toEqual(["release"]);
		expect(jobs.release.needs).toBeUndefined();
		expect(jobs.release.uses).toBeUndefined();
	});

	it.each([
		...readdirSync(WORKFLOWS).map((name) => join(WORKFLOWS, name)),
		".releaserc.json",
	])("%s neither signs nor publishes the extension", (path) => {
		expect(readFileSync(path, "utf8")).not.toMatch(
			/AMO_|WEB_EXT|web-ext|\.xpi|updates\.json|extension\.yml|extension --sign/,
		);
	});
});
