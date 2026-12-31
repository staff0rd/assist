import { beforeEach, describe, expect, it, vi } from "vitest";
import { applySetStatus } from "./applySetStatus";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { makeSession } from "../../../test/mothers/makeSession";

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));

describe("applySetStatus", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("forwards a status change for a live session", () => {
		const s = makeSession({ status: "waiting" });
		const onStatusChange = vi.fn();

		applySetStatus(
			new Map([[s.id, s]]),
			s.id,
			"running",
			"pretool",
			onStatusChange,
		);

		expect(onStatusChange).toHaveBeenCalledWith(s, "running");
	});

	it("clears wrap-up leftovers when the user next prompts", () => {
		const s = makeSession({
			status: "waiting",
			leftovers: ["commit retro.md"],
		});

		applySetStatus(new Map([[s.id, s]]), s.id, "running", "prompt", vi.fn());

		expect(s.leftovers).toBeUndefined();
	});

	it("keeps wrap-up leftovers through the turn's own tool hooks", () => {
		const s = makeSession({
			status: "running",
			leftovers: ["commit retro.md"],
		});

		applySetStatus(new Map([[s.id, s]]), s.id, "waiting", "stop", vi.fn());

		expect(s.leftovers).toEqual(["commit retro.md"]);
	});

	it("rebinds a live session before applying the hook's status", () => {
		const s = makeSession({ status: "waiting" });
		const rebind = vi.fn();

		applySetStatus(
			new Map([[s.id, s]]),
			s.id,
			"running",
			"prompt",
			vi.fn(),
			rebind,
		);

		expect(rebind).toHaveBeenCalledWith(s);
	});

	it("does not rebind a stopped session", () => {
		const s = makeSession({ status: "stopped" });
		const rebind = vi.fn();

		applySetStatus(
			new Map([[s.id, s]]),
			s.id,
			"running",
			"prompt",
			vi.fn(),
			rebind,
		);

		expect(rebind).not.toHaveBeenCalled();
	});

	it("ignores hooks for a stopped session so a zombie process cannot resurrect it", () => {
		const s = makeSession({
			status: "stopped",
			undurable: { reason: "unpushed commits" },
		});
		const onStatusChange = vi.fn();

		applySetStatus(
			new Map([[s.id, s]]),
			s.id,
			"running",
			"pretool",
			onStatusChange,
		);

		expect(onStatusChange).not.toHaveBeenCalled();
		expect(s.status).toBe("stopped");
	});

	it.each([
		["a permission prompt", "permission"],
		["an AskUserQuestion picker", "pretool"],
	])("marks %s open until the session runs again", (_, source) => {
		const s = makeSession({ status: "running" });
		const sessions = new Map([[s.id, s]]);

		applySetStatus(sessions, s.id, "waiting", source, vi.fn());
		expect(s.permissionActive).toBe(true);

		applySetStatus(sessions, s.id, "running", "posttool", vi.fn());
		expect(s.permissionActive).toBe(false);
	});

	it("ignores a permission report for an SDK session but still rebinds it", () => {
		const s = makeSession({
			status: "running",
			pty: { sdk: {} } as unknown as Session["pty"],
		});
		const onStatusChange = vi.fn();
		const rebind = vi.fn();

		applySetStatus(
			new Map([[s.id, s]]),
			s.id,
			"waiting",
			"permission",
			onStatusChange,
			rebind,
		);

		expect(onStatusChange).not.toHaveBeenCalled();
		expect(s.permissionActive).toBeUndefined();
		expect(rebind).toHaveBeenCalledWith(s);
		expect(daemonLog).toHaveBeenCalledWith(
			expect.stringContaining("sdk query owns status"),
		);
	});

	it.each(["claude", "codex"] as const)(
		"changes a terminal %s session to waiting when a permission prompt opens",
		(harness) => {
			const s = makeSession({
				status: "running",
				harness,
				pty: {} as Session["pty"],
			});
			const onStatusChange = vi.fn();

			applySetStatus(
				new Map([[s.id, s]]),
				s.id,
				"waiting",
				"permission",
				onStatusChange,
			);

			expect(onStatusChange).toHaveBeenCalledWith(s, "waiting");
			expect(s.permissionActive).toBe(true);
		},
	);

	it("records that the agent resumed over a pending blocking preview", () => {
		const pendingPrPreview = {
			requestId: "check-1",
			title: "t",
			body: "",
			prNumber: null,
			kind: "check" as const,
		};
		const s = makeSession({
			status: "running",
			openPreviewEntries: [{ preview: pendingPrPreview }],
		});
		const sessions = new Map([[s.id, s]]);

		applySetStatus(sessions, s.id, "waiting", "stop", vi.fn());
		expect(s.resumedOverPreviews).toBeUndefined();

		applySetStatus(sessions, s.id, "running", "posttool", vi.fn());
		expect(s.resumedOverPreviews).toEqual(["check-1"]);
	});

	it("records a resume over every open decision preview", () => {
		const preview = (requestId: string, kind: "check" | "show") => ({
			preview: { requestId, title: "t", body: "", prNumber: null, kind },
		});
		const s = makeSession({
			status: "waiting",
			openPreviewEntries: [
				preview("check-2", "check"),
				preview("show-1", "show"),
				preview("check-1", "check"),
			],
		});

		applySetStatus(new Map([[s.id, s]]), s.id, "running", "prompt", vi.fn());

		expect(s.resumedOverPreviews).toEqual(["check-2", "check-1"]);
	});

	it("does not record a resume over a show preview", () => {
		const s = makeSession({
			status: "running",
			openPreviewEntries: [
				{
					preview: {
						requestId: "show-1",
						title: "t",
						body: "",
						prNumber: null,
						kind: "show",
					},
				},
			],
		});

		applySetStatus(new Map([[s.id, s]]), s.id, "running", "pretool", vi.fn());

		expect(s.resumedOverPreviews).toBeUndefined();
	});
});
