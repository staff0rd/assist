import { describe, expect, it } from "vitest";
import { resolveSharedRuleRepo } from "./resolveSharedRuleRepo";

const known = [
	"github.com/Org/app",
	"github.com/other/app",
	"github.com/org/web",
];
const resolve = (input: string) => resolveSharedRuleRepo(input, known, "/");

describe("resolveSharedRuleRepo", () => {
	it.each([
		["web", "github.com/org/web"],
		["org/app", "github.com/Org/app"],
		["git@github.com:org/web.git", "github.com/org/web"],
		["https://github.com/org/app", "github.com/Org/app"],
		["github.com/new/repo", "github.com/new/repo"],
	])("resolves %s to %s", (input, origin) => {
		expect(resolve(input)).toBe(origin);
	});

	it("asks for the full origin when a name is ambiguous", () => {
		expect(() => resolve("app")).toThrow("more than one repo");
	});
});
