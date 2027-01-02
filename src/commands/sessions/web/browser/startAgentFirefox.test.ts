import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../../../../shared/loadConfig";
import { allowAgentPopups } from "../../../browser/allowAgentPopups";
import { createFirefoxProfile } from "../../../extension/firefox/createFirefoxProfile";
import { firefoxExists } from "../../../extension/firefox/firefoxExists";
import { startFirefox } from "../../../extension/firefox/startFirefox";
import { startAgentFirefox } from "./startAgentFirefox";

vi.mock("../../../../lib/detectPlatform", () => ({
	detectPlatform: () => "wsl",
}));
vi.mock("../../../../shared/loadConfig", () => ({ loadConfig: vi.fn() }));
vi.mock("../../../browser/allowAgentPopups", () => ({
	allowAgentPopups: vi.fn(),
}));
vi.mock("../../../extension/firefox/firefoxExists", () => ({
	firefoxExists: vi.fn(),
}));
vi.mock("../../../extension/firefox/createFirefoxProfile", () => ({
	createFirefoxProfile: vi.fn(),
}));
vi.mock("../../../extension/firefox/startFirefox", () => ({
	startFirefox: vi.fn(),
}));
vi.mock("./browserLink", () => ({
	browserLink: { issueAgentClaim: (profile: string) => `code-for-${profile}` },
}));

const DEV = String.raw`C:\Program Files\Firefox Developer Edition\firefox.exe`;
const VSOCK = "UtilBindVsockAnyPort:317: socket failed 1";

async function post(body: unknown, headers: Record<string, string> = {}) {
	const server = createServer((req, res) => void startAgentFirefox(req, res));
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	try {
		const response = await fetch(`http://127.0.0.1:${port}/`, {
			method: "POST",
			headers,
			body: JSON.stringify(body),
		});
		return { port, status: response.status, body: await response.json() };
	} finally {
		server.close();
	}
}

describe("startAgentFirefox", () => {
	beforeEach(() => {
		vi.mocked(loadConfig).mockReturnValue({ browser: {} } as never);
		vi.mocked(firefoxExists).mockReturnValue(true);
		vi.mocked(createFirefoxProfile).mockResolvedValue(undefined);
		vi.mocked(startFirefox).mockResolvedValue(undefined);
		vi.mocked(allowAgentPopups).mockReturnValue({
			profileDir: "/profiles/agent",
		});
	});
	afterEach(() => vi.resetAllMocks());

	it("creates the profile, allows popups, then starts it on the claim page", async () => {
		const { port, status, body } = await post({ profile: "agent" });
		expect(status).toBe(200);
		expect(body).toEqual({
			started: { path: DEV, profileDir: "/profiles/agent" },
		});
		expect(createFirefoxProfile).toHaveBeenCalledExactlyOnceWith(
			"wsl",
			DEV,
			"agent",
		);
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith("wsl", DEV, [
			"-P",
			"agent",
			`http://localhost:${port}/browser/agent?code=code-for-agent`,
		]);
		const [created, allowed, started] = [
			createFirefoxProfile,
			allowAgentPopups,
			startFirefox,
		].map((step) => vi.mocked(step).mock.invocationCallOrder[0]);
		expect(created).toBeLessThan(allowed);
		expect(allowed).toBeLessThan(started);
	});

	it("takes the Firefox path from its own config, not from the command", async () => {
		const firefoxPath = String.raw`D:\Firefox\firefox.exe`;
		vi.mocked(loadConfig).mockReturnValue({
			browser: { firefoxPath },
		} as never);
		await post({
			profile: "agent",
			firefoxPath: String.raw`C:\evil.exe`,
			path: String.raw`C:\evil.exe`,
			args: ["--evil"],
		});
		expect(startFirefox).toHaveBeenCalledExactlyOnceWith("wsl", firefoxPath, [
			"-P",
			"agent",
			expect.stringContaining("/browser/agent?code="),
		]);
	});

	it.each([
		{ profile: "-headless" },
		{ profile: String.raw`agent C:\elsewhere` },
		{ profile: "" },
		{ profile: ["agent"] },
		{},
	])("refuses $profile as a profile name", async (body) => {
		expect(await post(body)).toMatchObject({
			status: 400,
			body: { error: "Invalid agent profile" },
		});
		expect(createFirefoxProfile).not.toHaveBeenCalled();
		expect(startFirefox).not.toHaveBeenCalled();
	});

	it("refuses web pages", async () => {
		const reply = await post(
			{ profile: "agent" },
			{ Origin: "https://evil.example" },
		);
		expect(reply.status).toBe(403);
		expect(startFirefox).not.toHaveBeenCalled();
	});

	it("opens nothing when no Firefox is at the path", async () => {
		vi.mocked(firefoxExists).mockReturnValue(false);
		const { status, body } = await post({ profile: "agent" });
		expect(status).toBe(500);
		expect(body.error).toContain(DEV);
		expect(body.error).toContain("assist config set browser.firefoxPath");
		expect(createFirefoxProfile).not.toHaveBeenCalled();
	});

	it("says why the profile could not be created", async () => {
		vi.mocked(createFirefoxProfile).mockResolvedValue(VSOCK);
		expect(await post({ profile: "agent" })).toMatchObject({
			status: 500,
			body: {
				error: `could not create the Firefox profile agent with ${DEV}: ${VSOCK}`,
			},
		});
		expect(startFirefox).not.toHaveBeenCalled();
	});

	it("says why Firefox could not be started", async () => {
		vi.mocked(startFirefox).mockResolvedValue(VSOCK);
		expect(await post({ profile: "agent" })).toMatchObject({
			status: 500,
			body: { error: `could not start Firefox at ${DEV}: ${VSOCK}` },
		});
	});
});
