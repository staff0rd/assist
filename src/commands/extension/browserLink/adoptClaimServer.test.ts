import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adoptClaimServer } from "./adoptClaimServer";

describe("adoptClaimServer", () => {
	let stored: Record<string, unknown>;
	let writes: number;

	beforeEach(() => {
		stored = {};
		writes = 0;
		vi.stubGlobal("browser", {
			storage: {
				local: {
					get: async (key: string) => ({ [key]: stored[key] }),
					set: async (items: object) => {
						writes++;
						Object.assign(stored, items);
					},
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
		stored.serverUrl = "http://localhost:3200";
		await adoptClaimServer("http://localhost:3200/browser/agent?code=c0de");
		expect(writes).toBe(0);
	});

	it("ignores claim pages that are not on this computer", async () => {
		await adoptClaimServer("http://evil.example:3200/browser/agent?code=c0de");
		expect(stored).toEqual({});
	});
});
