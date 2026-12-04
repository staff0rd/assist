import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { ObservedLimits } from "./ObservedLimits";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

const now = () => Math.floor(Date.now() / 1000);
const savedPath = () =>
	join(mkdtempSync(join(tmpdir(), "observed-limits-")), "limits.json");

describe("ObservedLimits restore", () => {
	it("restores the last reading of each account after a restart", () => {
		const path = savedPath();
		new ObservedLimits(path).observe(undefined, {
			five_hour: { used_percentage: 70, resets_at: now() + 3600 },
		});

		expect(new ObservedLimits(path).levels(undefined).five_hour).toBe("warn");
	});

	it("counts a restored reading whose window has reset as ok", () => {
		const path = savedPath();
		new ObservedLimits(path).observe(undefined, {
			five_hour: { used_percentage: 99, resets_at: now() - 60 },
		});

		expect(new ObservedLimits(path).levels(undefined)).toEqual({
			five_hour: "ok",
			seven_day: "ok",
		});
	});

	it("starts empty when nothing was saved", () => {
		expect(new ObservedLimits(savedPath()).greetings()).toEqual([]);
	});
});
