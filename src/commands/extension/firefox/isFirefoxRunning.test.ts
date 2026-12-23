import { describe, expect, it, vi } from "vitest";
import { isFirefoxRunning } from "./isFirefoxRunning";

const LISTED = "firefox.exe   1234 Console  1  100 K";
const NOT_LISTED =
	"INFO: No tasks are running which match the specified criteria.";

const failing = (code: unknown) => async () => {
	throw Object.assign(new Error("failed"), { code });
};

describe("isFirefoxRunning", () => {
	it.each(["macos", "linux"])("checks pgrep on %s", async (platform) => {
		expect(await isFirefoxRunning(platform, async () => "123\n")).toBe(true);
		expect(await isFirefoxRunning(platform, failing(1))).toBe(false);
	});

	it("checks tasklist on Windows", async () => {
		expect(await isFirefoxRunning("windows", async () => LISTED)).toBe(true);
		expect(await isFirefoxRunning("windows", async () => NOT_LISTED)).toBe(
			false,
		);
	});

	it("sees Firefox on Windows from WSL", async () => {
		const exec = vi.fn(async (command: string) =>
			command === "pgrep" ? failing(1)() : LISTED,
		);
		expect(await isFirefoxRunning("wsl", exec)).toBe(true);
		expect(exec).toHaveBeenCalledWith("tasklist.exe", expect.any(Array));
	});

	it("sees Firefox inside WSL when Windows has none", async () => {
		expect(
			await isFirefoxRunning("wsl", async (command) =>
				command === "pgrep" ? "123\n" : NOT_LISTED,
			),
		).toBe(true);
	});

	it.each(["macos", "linux", "windows", "wsl", "unknown"])(
		"is undefined on %s when it can't look",
		async (platform) => {
			expect(
				await isFirefoxRunning(platform, failing("ENOENT")),
			).toBeUndefined();
		},
	);

	it("doesn't call Firefox closed when WSL can't reach Windows", async () => {
		expect(
			await isFirefoxRunning("wsl", (command) =>
				failing(command === "pgrep" ? 1 : "ENOENT")(),
			),
		).toBeUndefined();
	});
});
