import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RunConfig } from "../../../shared/types";

const mocks = vi.hoisted(() => ({
	platform: vi.fn(),
	ensureRunServe: vi.fn(),
	report: vi.fn(),
}));

vi.mock("../../../lib/detectPlatform", () => ({
	detectPlatform: mocks.platform,
}));
vi.mock("./ensureRunServe", () => ({ ensureRunServe: mocks.ensureRunServe }));

vi.mock("./reportTailscaleUrl", () => ({ reportTailscaleUrl: mocks.report }));

import { prepareTailscaleServe } from "./prepareTailscaleServe";
import { ServeRefusalError } from "./ServeRefusalError";

const ENTRY: RunConfig = {
	name: "docs:preview",
	command: "pnpm",
	port: 4174,
	tailscale: { port: 4173 },
};

let printed: string[];

beforeEach(() => {
	vi.restoreAllMocks();
	mocks.platform.mockReset().mockReturnValue("wsl");
	mocks.ensureRunServe
		.mockReset()
		.mockResolvedValue({ url: "http://pc.ts.net:4173" });
	mocks.report.mockReset();
	printed = [];
	const print = (line: string) => void printed.push(line);
	vi.spyOn(console, "log").mockImplementation(print);
	vi.spyOn(console, "error").mockImplementation(print);
	vi.spyOn(process, "exit").mockImplementation((code) => {
		throw new Error(`exit ${code}`);
	});
});

describe("prepareTailscaleServe", () => {
	it("does nothing for an entry without tailscale", async () => {
		await prepareTailscaleServe({ ...ENTRY, tailscale: undefined });
		expect(mocks.ensureRunServe).not.toHaveBeenCalled();
		expect(printed).toEqual([]);
	});

	it("prints the link with the entry's path", async () => {
		await prepareTailscaleServe({ ...ENTRY, path: "swagger" });
		expect(printed.join("\n")).toContain(
			"http://pc.ts.net:4173/swagger, served from port 4174",
		);
	});

	it("reports the confirmed address for its session only", async () => {
		await prepareTailscaleServe(ENTRY);
		expect(mocks.report).not.toHaveBeenCalled();

		await prepareTailscaleServe(ENTRY, "7");
		expect(mocks.report).toHaveBeenCalledWith("7", "http://pc.ts.net:4173");
	});

	it("reports nothing without a link", async () => {
		mocks.ensureRunServe.mockResolvedValue({ unavailable: "off" });
		await prepareTailscaleServe(ENTRY, "7");
		expect(mocks.report).not.toHaveBeenCalled();
	});

	it.each(["wsl", "macos", "linux", "windows"])(
		"refuses equal or missing ports on %s",
		async (platform) => {
			mocks.platform.mockReturnValue(platform);
			await expect(
				prepareTailscaleServe({ ...ENTRY, port: 4173 }),
			).rejects.toThrow("exit 1");
			await expect(
				prepareTailscaleServe({ ...ENTRY, port: undefined }),
			).rejects.toThrow("exit 1");
			expect(printed.join("\n")).toContain(
				"docs:preview: port and tailscale.port are both 4173.",
			);
			expect(printed.join("\n")).toContain(
				"docs:preview: tailscale.port is set without port.",
			);
			expect(mocks.ensureRunServe).not.toHaveBeenCalled();
		},
	);

	it("leaves Tailscale alone off WSL", async () => {
		mocks.platform.mockReturnValue("macos");
		await prepareTailscaleServe(ENTRY);
		expect(mocks.ensureRunServe).not.toHaveBeenCalled();
	});

	it("warns and carries on when there is no link", async () => {
		mocks.ensureRunServe.mockResolvedValue({
			unavailable: "Tailscale is Stopped",
		});
		await prepareTailscaleServe(ENTRY);
		expect(printed[0]).toContain("No Tailscale link: Tailscale is Stopped.");
		expect(printed[1]).toContain("Open http://localhost:4174 instead.");
	});

	it("exits with the fix when the port is taken", async () => {
		mocks.ensureRunServe.mockRejectedValue(
			new ServeRefusalError("Tailscale Serve already sends port 4173 away.", [
				"tailscale.exe serve --http=4173 off",
			]),
		);
		await expect(prepareTailscaleServe(ENTRY)).rejects.toThrow("exit 1");
		expect(printed.at(-1)).toBe("tailscale.exe serve --http=4173 off");
	});
});
