import { delimiter, join } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveOpPath } from "./resolveOpPath";

const WIN_LINKS = "/mnt/c/Users/me/AppData/Local/Microsoft/WinGet/Links";
const pathEnv = ["/usr/local/bin", "/usr/bin", WIN_LINKS].join(delimiter);

const existing =
	(...paths: string[]) =>
	(path: string) =>
		paths.includes(path);

describe("resolveOpPath", () => {
	it("prefers op on PATH", () => {
		expect(
			resolveOpPath({
				platform: "wsl",
				pathEnv,
				exists: existing("/usr/bin/op", join(WIN_LINKS, "op.exe")),
			}),
		).toEqual({ path: "/usr/bin/op" });
	});

	it("falls back to the Windows op.exe under WSL", () => {
		expect(
			resolveOpPath({
				platform: "wsl",
				pathEnv,
				exists: existing(join(WIN_LINKS, "op.exe")),
			}),
		).toEqual({ path: join(WIN_LINKS, "op.exe") });
	});

	it("does not look for op.exe outside WSL", () => {
		expect(
			resolveOpPath({
				platform: "linux",
				pathEnv,
				exists: existing(join(WIN_LINKS, "op.exe")),
			}),
		).toEqual({ tried: ["op on PATH"] });
	});

	it("names what it tried when nothing is found under WSL", () => {
		expect(
			resolveOpPath({ platform: "wsl", pathEnv, exists: existing() }),
		).toEqual({ tried: ["op on PATH", "op.exe on PATH"] });
	});

	it("uses browser.opPath over PATH", () => {
		expect(
			resolveOpPath({
				configured: "/opt/op",
				platform: "wsl",
				pathEnv,
				exists: existing("/opt/op", "/usr/bin/op"),
			}),
		).toEqual({ path: "/opt/op" });
	});

	it("does not fall back when browser.opPath is missing", () => {
		expect(
			resolveOpPath({
				configured: "/opt/op",
				platform: "linux",
				pathEnv,
				exists: existing("/usr/bin/op"),
			}),
		).toEqual({ tried: ["browser.opPath /opt/op"] });
	});
});
