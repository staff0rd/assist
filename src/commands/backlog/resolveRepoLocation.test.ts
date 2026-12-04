import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as fsMockModule from "../../test/mocks/fsMock";
import { getCachedOriginAsync } from "./getCachedOrigin";
import { getCurrentOrigin } from "./getCurrentOrigin";
import {
	resolveRepoLocation,
	resolveRepoLocationAsync,
} from "./resolveRepoLocation";

vi.mock("node:fs", async () =>
	(
		await vi.importActual<typeof fsMockModule>("../../test/mocks/fsMock")
	).fsMock(),
);
vi.mock("./getCurrentOrigin", () => ({ getCurrentOrigin: vi.fn() }));
vi.mock("./getCachedOrigin", () => ({ getCachedOriginAsync: vi.fn() }));

const mockExists = vi.mocked(existsSync);
const mockOrigin = vi.mocked(getCurrentOrigin);
const mockCachedOrigin = vi.mocked(getCachedOriginAsync);

afterEach(() => vi.clearAllMocks());

describe("resolveRepoLocation", () => {
	it("returns the known cwd without touching disk", () => {
		expect(
			resolveRepoLocation("github.com/org/repo", "/work/repo", "/base"),
		).toEqual({ cwd: "/work/repo" });
		expect(mockExists).not.toHaveBeenCalled();
	});

	it("returns nothing for local: origins with no known cwd", () => {
		expect(
			resolveRepoLocation("local:/home/user/repo", undefined, "/base"),
		).toEqual({});
	});

	it("offers a clone target when nothing exists at the path", () => {
		mockExists.mockReturnValue(false);
		expect(
			resolveRepoLocation("github.com/org/repo", undefined, "/base"),
		).toEqual({ cloneTarget: resolve("/base/repo") });
	});

	it("adopts an existing checkout whose origin matches as the cwd", () => {
		mockExists.mockReturnValue(true);
		mockOrigin.mockReturnValue("github.com/org/repo");
		expect(
			resolveRepoLocation("github.com/org/repo", undefined, "/base"),
		).toEqual({ cwd: resolve("/base/repo") });
	});

	it("adopts an existing checkout whose origin differs only by case", () => {
		mockExists.mockReturnValue(true);
		mockOrigin.mockReturnValue("github.com/makerxstudio/yoke");
		expect(
			resolveRepoLocation("github.com/MakerXStudio/yoke", undefined, "/base"),
		).toEqual({ cwd: resolve("/base/yoke") });
	});

	it("offers a clone target when the path holds a different repo", () => {
		mockExists.mockReturnValue(true);
		mockOrigin.mockReturnValue("github.com/org/other");
		expect(
			resolveRepoLocation("github.com/org/repo", undefined, "/base"),
		).toEqual({ cloneTarget: resolve("/base/repo") });
	});
});

describe("resolveRepoLocationAsync", () => {
	it("adopts an existing checkout via the memoised async lookup", async () => {
		mockExists.mockReturnValue(true);
		mockCachedOrigin.mockResolvedValue("github.com/org/repo");
		expect(
			await resolveRepoLocationAsync("github.com/org/repo", undefined, "/base"),
		).toEqual({ cwd: resolve("/base/repo") });
		expect(mockCachedOrigin).toHaveBeenCalledWith(resolve("/base/repo"));
		expect(mockOrigin).not.toHaveBeenCalled();
	});

	it("offers a clone target when the path holds a different repo", async () => {
		mockExists.mockReturnValue(true);
		mockCachedOrigin.mockResolvedValue("github.com/org/other");
		expect(
			await resolveRepoLocationAsync("github.com/org/repo", undefined, "/base"),
		).toEqual({ cloneTarget: resolve("/base/repo") });
	});

	it("skips git entirely when the cwd is already known", async () => {
		expect(
			await resolveRepoLocationAsync(
				"github.com/org/repo",
				"/work/repo",
				"/base",
			),
		).toEqual({ cwd: "/work/repo" });
		expect(mockCachedOrigin).not.toHaveBeenCalled();
	});
});
