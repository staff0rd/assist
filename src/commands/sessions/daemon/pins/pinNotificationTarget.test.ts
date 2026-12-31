import { describe, expect, it } from "vitest";
import type { SessionClient } from "../broadcast";
import { pinNotificationTarget } from "./pinNotificationTarget";

const peer: SessionClient = { send: () => {} };
const localDashboard: SessionClient = { send: () => {} };

function target(viewerNode?: string, lastDashboard?: SessionClient | string) {
	return pinNotificationTarget({
		viewerNode,
		lastDashboard,
		localNode: "work-wsl",
		clientFor: (node) => (node === "mac" ? peer : undefined),
	});
}

describe("pinNotificationTarget", () => {
	it("targets the viewer's node over a more recently used dashboard", () => {
		expect(target("mac", localDashboard)).toEqual({
			kind: "peer",
			rule: "active-viewer",
			node: "mac",
			peer,
		});
		expect(target("work-wsl", "mac")).toMatchObject({
			kind: "local",
			rule: "active-viewer",
		});
	});

	it("targets the last-used dashboard's node when there is no active viewer", () => {
		expect(target(undefined, "mac")).toEqual({
			kind: "peer",
			rule: "last-used-dashboard",
			node: "mac",
			peer,
		});
	});

	it.each([
		["the last-used dashboard is here", undefined, localDashboard],
		["no dashboard is open", undefined, undefined],
		["the dashboard's node is not connected", undefined, "laptop"],
		["the viewer's node is not connected", "laptop", "mac"],
	])("stays local when %s", (_label, viewerNode, lastDashboard) => {
		expect(target(viewerNode, lastDashboard)).toMatchObject({
			kind: "local",
			rule: lastDashboard === localDashboard ? "last-used-dashboard" : "local",
		});
	});
});
