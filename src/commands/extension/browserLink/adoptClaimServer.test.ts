import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adoptClaimServer } from "./adoptClaimServer";

describe("adoptClaimServer", () => {
	let stored: Record<string, unknown>;

	beforeEach(() => {
		stored = {};
		vi.stubGlobal("browser", {
			storage: {
				local: {
					get: async (key: string) => ({ [key]: stored[key] }),
					set: async (items: object) => void Object.assign(stored, items),
				},
			},
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("points the extension at the local web server that served the claim page", async () => {
		await adoptClaimServer("http://localhost:3200/browser/agent?code=c0de");
		expect(stored.serverUrl).toBe("http://localhost:3200");
	});

	it("leaves the server alone when the claim page is on it already", async () => {
		await adoptClaimServer("http://localhost:3100/browser/agent?code=c0de");
		expect(stored).toEqual({});
	});

	it("ignores claim pages that are not on this computer", async () => {
		await adoptClaimServer("http://evil.example:3200/browser/agent?code=c0de");
		expect(stored).toEqual({});
	});
});
