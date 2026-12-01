import { describe, expect, it } from "vitest";
import { formatOriginRepo } from "./formatOriginRepo";

describe("formatOriginRepo", () => {
	it("drops the host from a remote origin", () => {
		expect(formatOriginRepo("github.com/acme/widgets")).toBe("acme/widgets");
	});

	it("keeps nested group paths", () => {
		expect(formatOriginRepo("gitlab.com/acme/tools/widgets")).toBe(
			"acme/tools/widgets",
		);
	});

	it("leaves a local origin as is", () => {
		expect(formatOriginRepo("local:/home/me/widgets")).toBe(
			"local:/home/me/widgets",
		);
	});
});
