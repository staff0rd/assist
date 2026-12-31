import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../test/mothers/makeSession";
import type { Session } from "../daemon/createSession";
import { handleCloseOwnPreviews } from "../daemon/handleCloseOwnPreviews";
import { PrPreviewCoordinator } from "../daemon/PrPreviewCoordinator";
import { requestDaemonReply } from "../daemon/requestDaemonReply";
import type { SessionManager } from "../daemon/SessionManager";
import { toSessionInfo } from "../daemon/toSessionInfo";
import type { PrPreview } from "../shared/SessionInfoBase";
import { closePreview } from "./closePreview";
import { findDaemonSession } from "./findDaemonSession";
import { sessionPreviews } from "./sessionPreviews";

vi.mock("../daemon/requestDaemonReply", () => ({
	requestDaemonReply: vi.fn(),
}));
vi.mock("./findDaemonSession", () => ({ findDaemonSession: vi.fn() }));
vi.mock("../daemon/daemonLog", () => ({ daemonLog: vi.fn() }));

function preview(
	requestId: string,
	kind: PrPreview["kind"],
	title: string,
): PrPreview {
	return { requestId, kind, title, body: "b", prNumber: null };
}

function setup() {
	const open = () => [
		{ preview: preview("s1", "show", "Links") },
		{ preview: preview("r1", "ask", "Plan"), waiter: { send: vi.fn() } },
	];
	const own = makeSession({ id: "7", openPreviewEntries: open() });
	const other = makeSession({
		id: "8",
		openPreviewEntries: [{ preview: preview("x1", "ask", "Theirs") }],
	});
	const sessions = new Map<string, Session>([
		["7", own],
		["8", other],
	]);
	const m = {
		session: (id: string) => sessions.get(id),
		prPreview: new PrPreviewCoordinator(sessions, vi.fn()),
	} as unknown as SessionManager;
	vi.mocked(requestDaemonReply).mockImplementation(async (message) => {
		let reply: unknown;
		const client = { send: (raw: string) => (reply = JSON.parse(raw)) };
		handleCloseOwnPreviews(client, m, message);
		return reply;
	});
	vi.mocked(findDaemonSession).mockImplementation(async (id) =>
		toSessionInfo(sessions.get(id) as Session),
	);
	return { own, other };
}

const openIds = (session: Session) =>
	(session.openPreviewEntries ?? []).map((e) => e.preview.requestId);

const printed = (method: "log" | "error") =>
	vi.mocked(console[method]).mock.calls.flat().join("\n");

describe("an agent's own previews", () => {
	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.spyOn(console, "log").mockImplementation(() => {});
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
		process.exitCode = undefined;
	});

	it("lists the current session's previews with their ids by default", async () => {
		setup();

		await sessionPreviews(undefined, {});

		expect(printed("log")).toContain("Title: Links\nId: s1");
		expect(printed("log")).toContain("Title: Plan\nId: r1");
	});

	it("lists a named session's previews with their ids as JSON", async () => {
		setup();

		await sessionPreviews("8", { json: true });

		expect(JSON.parse(printed("log"))).toMatchObject([
			{ id: "x1", title: "Theirs" },
		]);
	});

	it("needs a session id outside a session", async () => {
		setup();
		vi.stubEnv("ASSIST_SESSION_ID", "");

		await sessionPreviews(undefined, {});

		expect(printed("error")).toContain("not a session managed by");
		expect(process.exitCode).toBe(1);
	});

	it("closes only the named preview and prints its title", async () => {
		const { own } = setup();

		await closePreview("r1", {});

		expect(openIds(own)).toEqual(["s1"]);
		expect(printed("log")).toBe('Closed "Plan" without a decision.');
		expect(process.exitCode).toBeUndefined();
	});

	it("closes every preview, shows included, with --all", async () => {
		const { own, other } = setup();

		await closePreview(undefined, { all: true });

		expect(openIds(own)).toEqual([]);
		expect(openIds(other)).toEqual(["x1"]);
		expect(printed("log")).toBe(
			'Closed "Links" without a decision.\nClosed "Plan" without a decision.',
		);
	});

	it.each(["nope", "x1"])(
		"refuses %s, which is not open here, and lists what is",
		async (id) => {
			const { own, other } = setup();

			await closePreview(id, {});

			expect(openIds(own)).toEqual(["s1", "r1"]);
			expect(openIds(other)).toEqual(["x1"]);
			expect(printed("error")).toContain('- show "Links" (s1)');
			expect(printed("error")).toContain('- ask "Plan" (r1)');
			expect(process.exitCode).toBe(1);
		},
	);

	it.each([
		[undefined, {}],
		["r1", { all: true }],
	])("refuses id %s with options %o", async (id, options) => {
		const { own } = setup();

		await closePreview(id, options);

		expect(openIds(own)).toEqual(["s1", "r1"]);
		expect(process.exitCode).toBe(1);
	});

	it("fails when the daemon does not answer", async () => {
		vi.mocked(requestDaemonReply).mockResolvedValue(undefined);

		await closePreview("r1", {});

		expect(printed("error")).toContain("did not answer");
		expect(process.exitCode).toBe(1);
	});

	it("runs both commands without a permission prompt", () => {
		const lines = (file: string) => readFileSync(file, "utf8").split("\n");

		expect(lines("allowed.cli-reads")).toContain("assist sessions previews");
		expect(lines("allowed.cli-writes")).toContain(
			"assist sessions close-preview",
		);
	});
});
