import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { openBrowser } from "../../lib/openBrowser";
import { redditImagesView } from "./redditImagesView";
import { chooseListenTarget } from "./view/chooseListenTarget";

vi.mock("./view/chooseListenTarget", () => ({ chooseListenTarget: vi.fn() }));
vi.mock("../../lib/openBrowser", () => ({ openBrowser: vi.fn() }));
const LOCAL = { address: "127.0.0.1", linkHost: "localhost" };

const errors: string[] = [];
let busy: Server;
let busyPort: number;

beforeEach(async () => {
	errors.length = 0;
	vi.spyOn(console, "log").mockImplementation(() => {});
	vi.spyOn(console, "error").mockImplementation((line) => {
		errors.push(line);
	});
	vi.mocked(chooseListenTarget).mockResolvedValue(LOCAL);
	busy = createServer();
	await new Promise<void>((resolve) => {
		busy.listen(0, "127.0.0.1", resolve);
	});
	busyPort = (busy.address() as AddressInfo).port;
});

afterEach(() => {
	busy.close();
	process.exitCode = undefined;
	vi.clearAllMocks();
	vi.restoreAllMocks();
});

it("reports a port already in use and exits non-zero", async () => {
	await redditImagesView({ port: String(busyPort), open: false });
	await vi.waitFor(() => expect(process.exitCode).toBe(1));
	expect(errors.join("\n")).toContain(`port ${busyPort} is already in use`);
});

it("refuses a port that is not a number", async () => {
	await redditImagesView({ port: "abc" });
	expect(process.exitCode).toBe(1);
	expect(chooseListenTarget).not.toHaveBeenCalled();
});

it("says why only this computer can open the page", async () => {
	vi.mocked(chooseListenTarget).mockResolvedValue({
		...LOCAL,
		localOnlyReason: "Tailscale is Stopped",
	});
	await redditImagesView({ port: String(busyPort), open: false });
	expect(errors[0]).toContain("Tailscale is Stopped");
	await vi.waitFor(() => expect(process.exitCode).toBe(1));
});

it("closes the Tailscale listener when localhost's port is in use", async () => {
	vi.mocked(chooseListenTarget).mockResolvedValue({
		address: "127.0.0.2",
		linkHost: "desk.example",
		alsoLocalhost: true,
	});
	await redditImagesView({ port: String(busyPort), open: true });
	await vi.waitFor(() => expect(process.exitCode).toBe(1));
	expect(errors.join("\n")).toContain(`port ${busyPort} is already in use`);
	expect(openBrowser).not.toHaveBeenCalled();
	await expect(fetch(`http://127.0.0.2:${busyPort}/`)).rejects.toThrow();
});
