import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./resolveCurrentOriginAsync", () => ({
	resolveCurrentOriginAsync: vi.fn(),
}));

vi.mock("./getCurrentOrigin", () => ({
	resolveCurrentOrigin: vi.fn(),
}));

import { getCachedOrigin, getCachedOriginAsync } from "./getCachedOrigin";
import { resolveCurrentOrigin } from "./getCurrentOrigin";
import { resolveCurrentOriginAsync } from "./resolveCurrentOriginAsync";

const mockAsync = vi.mocked(resolveCurrentOriginAsync);
const mockSync = vi.mocked(resolveCurrentOrigin);

afterEach(() => vi.resetAllMocks());

describe("getCachedOriginAsync", () => {
	it("resolves a stable origin once and serves later calls from the cache", async () => {
		mockAsync.mockResolvedValue({ origin: "github.com/org/a", stable: true });

		expect(await getCachedOriginAsync("/repos/a")).toBe("github.com/org/a");
		expect(await getCachedOriginAsync("/repos/a")).toBe("github.com/org/a");

		expect(mockAsync).toHaveBeenCalledTimes(1);
	});

	it("retries an unstable origin on the next call", async () => {
		mockAsync
			.mockResolvedValueOnce({ origin: "local:/repos/b", stable: false })
			.mockResolvedValueOnce({ origin: "github.com/org/b", stable: true });

		expect(await getCachedOriginAsync("/repos/b")).toBe("local:/repos/b");
		expect(await getCachedOriginAsync("/repos/b")).toBe("github.com/org/b");

		expect(mockAsync).toHaveBeenCalledTimes(2);
	});

	it("shares one lookup between concurrent callers for the same cwd", async () => {
		mockAsync.mockResolvedValue({ origin: "github.com/org/c", stable: true });

		const results = await Promise.all([
			getCachedOriginAsync("/repos/c"),
			getCachedOriginAsync("/repos/c"),
		]);

		expect(results).toEqual(["github.com/org/c", "github.com/org/c"]);
		expect(mockAsync).toHaveBeenCalledTimes(1);
	});

	it("shares its cache with the synchronous lookup", async () => {
		mockAsync.mockResolvedValue({ origin: "github.com/org/d", stable: true });

		await getCachedOriginAsync("/repos/d");

		expect(getCachedOrigin("/repos/d")).toBe("github.com/org/d");
		expect(mockSync).not.toHaveBeenCalled();
	});
});
