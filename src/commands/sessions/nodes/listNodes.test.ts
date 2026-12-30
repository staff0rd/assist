import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listNodes } from "./listNodes";

const denied = vi.hoisted(() => ({ message: undefined as string | undefined }));

vi.mock("./queryNodes", () => ({ queryNodes: async () => undefined }));
vi.mock("../daemon/daemonDeniedMessage", () => ({
	daemonDeniedMessage: async () => denied.message,
}));
vi.mock("../shared/loadLinkSpecs", () => ({ loadLinkSpecs: () => [] }));
vi.mock("../shared/resolveNodeName", () => ({ resolveNodeName: () => "pc" }));

describe("listNodes without a daemon reply", () => {
	const log = vi.spyOn(console, "log");
	const output = () => log.mock.calls.flat().join("\n");

	beforeEach(() => {
		log.mockReset();
	});

	afterEach(() => {
		denied.message = undefined;
	});

	it("reports a denied connection rather than a stopped daemon", async () => {
		denied.message = "Access to the running sessions daemon was denied (EPERM)";
		await listNodes({});
		expect(output()).toContain(denied.message);
		expect(output()).not.toContain("not running");
	});

	it("reports a stopped daemon", async () => {
		await listNodes({});
		expect(output()).toContain("daemon not running");
	});
});
