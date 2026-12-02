import { describe, expect, it } from "vitest";
import { formatLocalTime } from "./formatLocalTime";

const at = "2026-12-02T00:30:00.000Z";

describe("formatLocalTime", () => {
	it("renders Sydney summer time with its abbreviation", () => {
		expect(formatLocalTime(at, "Australia/Sydney")).toBe(
			"Wed 2 Dec 11:30 AEDT",
		);
	});

	it("renders a US zone with its abbreviation", () => {
		expect(formatLocalTime(at, "America/New_York")).toBe("Tue 1 Dec 19:30 EST");
	});

	it("renders UTC as UTC", () => {
		expect(formatLocalTime(at, "UTC")).toBe("Wed 2 Dec 00:30 UTC");
	});

	it("falls back to the GMT offset for a zone with no abbreviation", () => {
		expect(formatLocalTime(at, "Asia/Bangkok")).toBe("Wed 2 Dec 07:30 GMT+7");
	});

	it("accepts epoch milliseconds and uses the host zone by default", () => {
		const hostZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
		expect(formatLocalTime(Date.parse(at))).toBe(formatLocalTime(at, hostZone));
	});
});
