import { describe, expect, it, vi } from "vitest";
import type { SessionClient } from "../broadcast";
import { forwardLinkCreate } from "./forwardLinkCreate";
import type { LinkContext } from "./LinkContext";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

function ungreeted() {
	const ctx = {
		spec: { name: "mac" },
		greeted: false,
		state: "disconnected",
		lastError: { message: "socket closed", at: "" },
	} as unknown as LinkContext;
	const received: Record<string, unknown>[] = [];
	const client: SessionClient = { send: (d) => received.push(JSON.parse(d)) };
	return { ctx, received, client };
}

describe("forwardLinkCreate on an ungreeted link", () => {
	it("names the pinned node and why for a pinned create", () => {
		const { ctx, received, client } = ungreeted();
		forwardLinkCreate(ctx, client, {
			type: "create",
			pinnedOrigin: "github.com/me/app",
			traceId: "t1",
		});
		expect(received).toEqual([
			{
				type: "error",
				message:
					"mac unavailable: mac is disconnected: socket closed. This repo only runs on mac.",
				requestType: "create",
				traceId: "t1",
			},
		]);
	});

	it("keeps the unpinned message unchanged", () => {
		const { ctx, received, client } = ungreeted();
		forwardLinkCreate(ctx, client, { type: "create" });
		expect(received[0].message).toBe(
			"mac unavailable: mac is disconnected: socket closed",
		);
	});
});
