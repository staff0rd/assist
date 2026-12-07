import { describe, expect, it } from "vitest";
import { unsignedExtension } from "./unsignedExtension";

describe("unsignedExtension", () => {
	it("reports a pending or failed version newer than the latest signed", () => {
		expect(
			unsignedExtension({ version: "1.2.0", state: "pending" }, "1.1.0"),
		).toEqual({ version: "1.2.0", signing: "pending" });
		expect(
			unsignedExtension({ version: "1.2.0", state: "failed" }, undefined),
		).toEqual({ version: "1.2.0", signing: "failed" });
	});

	it("ignores signed records and versions the latest signed already covers", () => {
		expect(
			unsignedExtension({ version: "1.2.0", state: "signed" }, "1.1.0"),
		).toBeUndefined();
		expect(
			unsignedExtension({ version: "1.2.0", state: "failed" }, "1.2.0"),
		).toBeUndefined();
		expect(unsignedExtension(undefined, "1.2.0")).toBeUndefined();
	});
});
