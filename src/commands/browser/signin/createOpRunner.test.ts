import { execFile } from "node:child_process";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createOpRunner } from "./createOpRunner";
import { resolveOpPath } from "./resolveOpPath";

vi.mock("node:child_process", () => ({ execFile: vi.fn() }));
vi.mock("./resolveOpPath", () => ({ resolveOpPath: vi.fn() }));

type Callback = (
	error: Error | null,
	result?: { stdout: string; stderr: string },
) => void;

function opFails(stderr: string, code?: string) {
	vi.mocked(execFile).mockImplementation(((...args: unknown[]) => {
		const callback = args.at(-1) as Callback;
		callback(Object.assign(new Error("Command failed"), { stderr, code }));
	}) as unknown as typeof execFile);
}

describe("createOpRunner", () => {
	afterEach(() => vi.resetAllMocks());

	it("names what it tried and how to install or point to op", () => {
		vi.mocked(resolveOpPath).mockReturnValue({
			tried: ["op on PATH", "op.exe on PATH"],
		});
		expect(() => createOpRunner({ platform: "wsl" })).toThrow(
			/tried op on PATH, op\.exe on PATH\)[\s\S]*assist config set browser\.opPath/,
		);
	});

	it("says how to sign in when op is signed out", async () => {
		vi.mocked(resolveOpPath).mockReturnValue({ path: "/bin/op.exe" });
		opFails(
			"[ERROR] 2026/12/26 10:00:00 You are not currently signed in. Please run `op signin --help` for instructions\n",
		);
		await expect(
			createOpRunner({ platform: "wsl" })(["whoami"]),
		).rejects.toThrow(
			/\/bin\/op\.exe\) is not signed in: You are not currently signed in[\s\S]*Windows 1Password app[\s\S]*op signin/,
		);
	});

	it("says the configured op could not run", async () => {
		vi.mocked(resolveOpPath).mockReturnValue({ path: "/gone/op" });
		opFails("", "ENOENT");
		await expect(
			createOpRunner({ platform: "linux", configured: "/gone/op" })(["whoami"]),
		).rejects.toThrow(/could not run the 1Password CLI at \/gone\/op/);
	});
});
