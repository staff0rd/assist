import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { assistConfigSchema } from "../../shared/types";
import { writeRepoConfigCache } from "../../shared/writeRepoConfigCache";
import { applyConfigSet } from "../config/applyConfigSet";
import { adviceContextFor } from "./adviceContextFor";
import { composeAdvice } from "./composeAdvice";

const origin = vi.hoisted(() => ({ current: "" }));
vi.mock("../backlog/getCachedOrigin", () => ({
	getCachedOrigin: () => origin.current,
}));

const rule = {
	title: "Testing roles",
	text: "Use the switcher.\n\nThen sign out.",
	repos: ["github.com/org/apm-api", "github.com/org/apm-web"],
};

function adviceIn(
	repo: string,
	config = "notify:\n  enabled: false\n",
): string {
	origin.current = repo;
	const dir = mkdtempSync(join(tmpdir(), "shared-rules-"));
	writeFileSync(join(dir, "assist.yml"), config);
	return composeAdvice(adviceContextFor(dir, {}));
}

describe("shared rules in session instructions", () => {
	afterEach(() => writeRepoConfigCache({}));

	it.each([...rule.repos, "github.com/Org/APM-web"])(
		"gives %s the full text from the cached config",
		(repo) => {
			writeRepoConfigCache({}, { sharedRules: [rule] });

			expect(adviceIn(repo)).toContain(`## ${rule.title}\n\n${rule.text}`);
		},
	);

	it.each(["github.com/org/apm", "github.com/other/apm-api", "local:/apm-api"])(
		"never gives it to %s",
		(repo) => {
			writeRepoConfigCache({}, { sharedRules: [rule] });

			const advice = adviceIn(repo);
			expect(advice).not.toContain(rule.title);
			expect(advice).not.toContain("switcher");
		},
	);

	it("is not hidden or replaced by a repo's own assist.yml", () => {
		writeRepoConfigCache({}, { sharedRules: [rule] });

		expect(adviceIn(rule.repos[0], "sharedRules: []\n")).toContain(rule.text);
	});

	it("is dropped whole by a version that predates the key", () => {
		const { sharedRules: _, ...olderShape } = assistConfigSchema.shape;
		const parsed = z
			.strictObject(olderShape)
			.safeParse({ sharedRules: [rule] });

		expect(parsed.error?.issues).toEqual([
			expect.objectContaining({
				code: "unrecognized_keys",
				path: [],
				keys: ["sharedRules"],
			}),
		]);
	});

	it("can't be set outside user (db)", () => {
		expect(applyConfigSet("sharedRules", [rule], false)).toMatchObject({
			ok: false,
		});
	});
});
