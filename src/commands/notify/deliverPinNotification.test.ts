import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const showNotification = vi.hoisted(() => vi.fn(() => true));
const requestDaemonReply = vi.hoisted(() => vi.fn());
vi.mock("./showNotification", () => ({ showNotification }));
vi.mock("../sessions/daemon/requestDaemonReply", () => ({
	requestDaemonReply,
}));
vi.mock("../sessions/shared/resolveNodeName", () => ({
	resolveNodeName: () => "work-wsl",
}));

import { deliverPinNotification } from "./deliverPinNotification";

const deliver = () =>
	deliverPinNotification({
		area: "schema",
		pin: "042",
		title: "t",
		message: "m",
	});

function daemonReplies(fields: object) {
	requestDaemonReply.mockImplementation(async ({ requestId }) => ({
		requestId,
		...fields,
	}));
}

describe("deliverPinNotification", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubEnv("ASSIST_SESSION_ID", "3");
	});
	afterEach(() => vi.unstubAllEnvs());

	it("does not notify here when a linked node showed the PIN", async () => {
		daemonReplies({ node: "mac", rule: "last-used-dashboard", shown: true });

		expect(await deliver()).toEqual({
			delivered: true,
			node: "mac",
			rule: "last-used-dashboard",
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("notifies here, keeping the daemon's node and rule, when it was not shown", async () => {
		daemonReplies({ node: "work-wsl", rule: "active-viewer", shown: false });

		expect(await deliver()).toEqual({
			delivered: true,
			node: "work-wsl",
			rule: "active-viewer",
		});
		expect(showNotification).toHaveBeenCalledOnce();
	});

	it("names this node when no daemon answers", async () => {
		requestDaemonReply.mockResolvedValue(undefined);

		expect(await deliver()).toEqual({
			delivered: true,
			node: "work-wsl",
			rule: "local",
		});
		expect(showNotification).toHaveBeenCalledOnce();
	});

	it("reads an older daemon's reply as shown on the active viewer's node", async () => {
		daemonReplies({ node: "mac" });

		expect(await deliver()).toEqual({
			delivered: true,
			node: "mac",
			rule: "active-viewer",
		});
		expect(showNotification).not.toHaveBeenCalled();
	});
});
