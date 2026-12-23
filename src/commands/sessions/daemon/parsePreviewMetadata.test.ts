import { describe, expect, it } from "vitest";
import { parsePreviewMetadata } from "./parsePreviewMetadata";

describe("parsePreviewMetadata", () => {
	it("keeps well-formed entries", () => {
		expect(
			parsePreviewMetadata([{ label: "Repository", value: "acme/widgets" }]),
		).toEqual([{ label: "Repository", value: "acme/widgets" }]);
	});

	it("keeps a string url", () => {
		expect(
			parsePreviewMetadata([
				{ label: "Parent", value: "acme/widgets#1", url: "https://x/1" },
				{ label: "Type", value: "Epic", url: 7 },
			]),
		).toEqual([
			{ label: "Parent", value: "acme/widgets#1", url: "https://x/1" },
			{ label: "Type", value: "Epic" },
		]);
	});

	it("keeps the blocked icon and drops an unknown one", () => {
		const entry = { label: "Add blocked by", value: "#41 Configure" };
		expect(
			parsePreviewMetadata([
				{ ...entry, icon: "blocked" },
				{ ...entry, icon: "skull" },
			]),
		).toEqual([{ ...entry, icon: "blocked" }, entry]);
	});

	it("keeps a struck entry and drops a malformed mark", () => {
		const entry = { label: "Remove blocked by", value: "#14 Sign-up form" };
		expect(
			parsePreviewMetadata([
				{ ...entry, struck: true },
				{ ...entry, struck: "yes" },
			]),
		).toEqual([{ ...entry, struck: true }, entry]);
	});

	it("drops entries that are not a label and a value", () => {
		expect(
			parsePreviewMetadata([{ label: "Type" }, "Epic", null, { value: "x" }]),
		).toBeUndefined();
	});

	it("ignores anything that is not an array", () => {
		expect(parsePreviewMetadata("Repository: acme/widgets")).toBeUndefined();
	});
});
