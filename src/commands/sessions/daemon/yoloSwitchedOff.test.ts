import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { SessionClient } from "./broadcast";
import type { Session } from "./createSession";
import { inheritAutopilot } from "./inheritAutopilot";
import { persistedSessionSchema } from "./persistedSessionSchema";
import { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { registerSpawnedSession } from "./registerSpawnedSession";
import { restoreBase } from "./restoreBase";
import type { SessionManager } from "./SessionManager";
import { sessionSettingHandlers } from "./sessionSettingHandlers";
import { spawnContextFrom } from "./spawnContextFrom";
import { toPersistedSession } from "./toPersistedSession";

vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => true }));
vi.mock("./daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./wirePtyEvents", () => ({ wirePtyEvents: vi.fn() }));
vi.mock("./wireSessionWatchers", () => ({ wireSessionWatchers: vi.fn() }));
vi.mock("./startSessionTitleGeneration", () => ({
	startSessionTitleGeneration: vi.fn(),
}));
const reportFailure = vi.hoisted(() => vi.fn());
vi.mock("./autopilot/autopilotScheduler", () => ({
	autopilotScheduler: { reportFailure },
}));

beforeEach(() => vi.clearAllMocks());

const question = {
	kind: "question",
	body: JSON.stringify({
		questions: [
			{
				question: "Pick?",
				header: "Pick",
				multiSelect: false,
				options: [
					{ label: "A (Recommended)", description: "" },
					{ label: "B", description: "" },
				],
			},
		],
	}),
};

const answerable: Record<string, unknown>[] = [
	question,
	{ kind: "ask" },
	{
		kind: "check",
		body: JSON.stringify({ title: "Works", steps: ["Do it"] }),
	},
	{ kind: "design" },
	{ kind: "new-session" },
	{ kind: "backlog-item", canStart: true },
	{ kind: "backlog-item" },
];

function setup(fields: Partial<Session> = {}) {
	const session = makeSession({
		id: "1",
		cwd: "/repo",
		autopilot: "root",
		...fields,
	});
	const sessions = new Map([["1", session]]);
	const prPreview = new PrPreviewCoordinator(sessions, vi.fn());
	const manager = {
		links: { route: () => false },
		session: (id: string) => sessions.get(id),
		update: (mutate: (s: typeof sessions) => boolean) => mutate(sessions),
		prPreview,
	} as unknown as SessionManager;
	const switchYolo = (enabled: boolean) =>
		sessionSettingHandlers["set-yolo"]({ send: vi.fn() }, manager, {
			sessionId: "1",
			enabled,
		});
	const open = (preview: Record<string, unknown>, requestId = "r1") => {
		const sent: Record<string, unknown>[] = [];
		const waiter: SessionClient = {
			send: (data: string) => sent.push(JSON.parse(data)),
		};
		prPreview.set(waiter, {
			sessionId: "1",
			requestId,
			previewKey: requestId,
			title: requestId,
			body: "",
			prNumber: null,
			...preview,
		});
		return sent;
	};
	const openIds = () =>
		session.openPreviewEntries?.map((e) => e.preview.requestId) ?? [];
	return { session, prPreview, switchYolo, open, openIds };
}

const approvedByAutopilot = [
	expect.objectContaining({
		type: "pr-decision",
		decision: "approve",
		autopilot: true,
	}),
];

function handOff(parent: Session) {
	const message: Record<string, unknown> = { autopilotFrom: parent.id };
	inheritAutopilot(message, () => parent);
	const child = makeSession({ id: "child", cwd: "/repo" });
	registerSpawnedSession(
		child,
		new Map(),
		new Set(),
		vi.fn(),
		vi.fn(),
		spawnContextFrom(message),
	);
	return child;
}

function restart(session: Session): Partial<Session> {
	const saved = persistedSessionSchema.parse(toPersistedSession(session));
	return restoreBase(session.id, saved);
}

describe("switching yolo off in an autopilot session", () => {
	it.each([...answerable, { kind: "pr" }])(
		"leaves a $kind preview for the user without pausing the schedule",
		(preview) => {
			const { session, prPreview, switchYolo, open, openIds } = setup({
				yolo: true,
			});
			switchYolo(false);

			const sent = open(preview);

			expect(sent).toEqual([]);
			expect(openIds()).toEqual(["r1"]);
			expect(session.autopilot).toBe("root");
			expect(reportFailure).not.toHaveBeenCalled();

			prPreview.decide({
				sessionId: "1",
				requestId: "r1",
				decision: "approve",
			});
			expect(sent).toHaveLength(1);
			expect(openIds()).toEqual([]);
		},
	);

	it("still holds after a daemon restart", () => {
		const before = setup({ yolo: true });
		before.switchYolo(false);

		const { open, openIds } = setup(restart(before.session));

		expect(open(question)).toEqual([]);
		expect(openIds()).toEqual(["r1"]);
	});

	it("holds in a session handed off from it, and in one handed off from that", () => {
		const parent = setup({ yolo: true });
		parent.switchYolo(false);

		const child = handOff(handOff(parent.session));
		const { open, openIds } = setup({ ...child, id: "1" });

		expect(child.autopilot).toBe("root");
		expect(open(question)).toEqual([]);
		expect(openIds()).toEqual(["r1"]);
	});

	it("opens a hand-off's Yolo switch off even where the repo's config has yolo on", () => {
		const handoff = {
			kind: "new-session",
			newSession: { type: "prompt", repo: "repo", yolo: true },
		};
		const { session, switchYolo, open } = setup({ yolo: true });
		switchYolo(false);
		open(handoff);
		expect(session.openPreviewEntries?.[0]?.preview.newSession?.yolo).toBe(
			false,
		);

		const interactive = setup({ autopilot: undefined, yolo: true });
		interactive.switchYolo(false);
		interactive.open(handoff);
		expect(
			interactive.session.openPreviewEntries?.[0]?.preview.newSession?.yolo,
		).toBe(true);
	});

	it("lets autopilot answer open and later previews once yolo is back on", () => {
		const { switchYolo, open, openIds } = setup({ yolo: true });
		switchYolo(false);
		const waiting = answerable.map((preview, i) => open(preview, `r${i}`));
		expect(openIds()).toHaveLength(answerable.length);

		switchYolo(true);

		for (const sent of waiting) expect(sent).toEqual(approvedByAutopilot);
		expect(openIds()).toEqual([]);
		expect(open(question, "later")).toEqual(approvedByAutopilot);
	});
});

describe("an autopilot session whose yolo switch was never used", () => {
	it.each([true, false, undefined])(
		"has autopilot answer every kind when started with yolo %s",
		(yolo) => {
			const { open, openIds } = setup({ yolo });
			answerable.forEach((preview, i) => {
				expect(open(preview, `r${i}`)).toEqual(approvedByAutopilot);
			});
			expect(openIds()).toEqual([]);
		},
	);

	it("still reports a preview autopilot cannot answer", () => {
		const { open } = setup({ yolo: false });
		open({ kind: "pr" });
		expect(reportFailure).toHaveBeenCalledOnce();
	});
});
