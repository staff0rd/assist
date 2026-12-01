import { describe, expect, it } from "vitest";
import { spliceCriteria } from "./spliceCriteria";

const body = [
	"## Acceptance criteria",
	"",
	"1. Parent one",
	"   1. Child a",
	"   2. Child b",
	"      1. Grandchild",
	"2. Parent two",
	"   1. Child c",
	"",
].join("\n");

const splice = (criteria: string[]) => spliceCriteria(body, criteria, "\n");

describe("spliceCriteria", () => {
	it("keeps three-level nesting under an edited parent", () => {
		const expected = body.replace("Parent one", "Parent one EDITED");
		expect(
			splice([
				"Parent one EDITED\n1. Child a\n2. Child b\n   1. Grandchild",
				"Parent two\n1. Child c",
			]),
		).toBe(expected);
		expect(
			splice([
				"Parent one EDITED\n1. Child a\n2. Child b\n1. Grandchild",
				"Parent two\n1. Child c",
			]),
		).toBe(expected);
	});

	it("writes unedited nested criteria back byte-for-byte", () => {
		expect(
			splice([
				"Parent one\n1. Child a\n2. Child b\n   1. Grandchild",
				"Parent two\n1. Child c",
			]),
		).toBe(body);
	});

	it("matches a criterion whose nested lines were sent space-joined", () => {
		expect(
			splice([
				"Parent one 1. Child a 2. Child b 1. Grandchild",
				"Parent two 1. Child c",
			]),
		).toBe(body);
	});
});
