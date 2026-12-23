import { describe, expect, it, vi } from "vitest";
import type { SdkSessionEvent } from "../../../../shared/harnessAdapters/types";
import { sdkSessionHandle } from "./sdkSessionHandle";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

describe("sdkSessionHandle", () => {
	it("replays a resume that completed before a listener attached", () => {
		const sdk = sdkSessionHandle("session s", false);
		sdk.emit({ kind: "resumed" });
		const events: SdkSessionEvent[] = [];
		sdk.handle.onEvent((event) => events.push(event));
		expect(events).toEqual([{ kind: "resumed" }]);
	});

	it("replays the last reported model to a late listener", () => {
		const sdk = sdkSessionHandle("session s", false);
		sdk.emit({ kind: "model", model: "claude-opus-5-6" });
		sdk.emit({ kind: "model", model: "claude-sonnet-5-6" });
		const events: SdkSessionEvent[] = [];
		sdk.handle.onEvent((event) => events.push(event));
		expect(events).toEqual([{ kind: "model", model: "claude-sonnet-5-6" }]);
	});

	it("replays nothing to a listener attached before any resume", () => {
		const sdk = sdkSessionHandle("session s", false);
		const events: SdkSessionEvent[] = [];
		sdk.handle.onEvent((event) => events.push(event));
		sdk.emit({ kind: "status", status: "waiting" });
		expect(events).toEqual([{ kind: "status", status: "waiting" }]);
	});
});
