import { describe, expect, it } from "vitest";
import { isNewerBuild } from "./isNewerBuild";

describe("isNewerBuild", () => {
	it("compares every dotted part numerically, build part included", () => {
		expect(isNewerBuild("0.1334.3.2", "0.1334.3.1")).toBe(true);
		expect(isNewerBuild("0.1334.10.1", "0.1334.9.4")).toBe(true);
		expect(isNewerBuild("0.1334.3.1", "0.1334.3")).toBe(true);
		expect(isNewerBuild("0.1334.3.1", "0.1334.3.1")).toBe(false);
		expect(isNewerBuild("0.1292.0", "0.1334.3.1")).toBe(false);
	});

	it("is never newer for a non-numeric version", () => {
		expect(isNewerBuild("1.0.0-dev", "0.1.0")).toBe(false);
		expect(isNewerBuild("1.0.0", "unknown")).toBe(false);
	});
});
