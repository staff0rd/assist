import { describe, expect, it } from "vitest";
import { isQuietPoll } from "./isQuietPoll";

describe("isQuietPoll", () => {
	it("keeps successful CPU polls out of the request log", () => {
		expect(isQuietPoll("/api/cpu", 200)).toBe(true);
	});

	it("still logs failed CPU polls", () => {
		expect(isQuietPoll("/api/cpu", 404)).toBe(false);
		expect(isQuietPoll("/api/cpu", 502)).toBe(false);
	});
});
