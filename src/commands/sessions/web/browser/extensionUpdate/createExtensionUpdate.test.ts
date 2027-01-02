import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isNewerBuild } from "../../../../extension/isNewerBuild";
import type { ProfileProcess } from "../../../../extension/firefox/profileProcess";
import { windowMarker } from "../../../../extension/browserLink/windowMarker";
import { createBrowserLink } from "../createBrowserLink";
import type { LinkSocket } from "../LinkSocket";
import { createExtensionUpdate } from "./createExtensionUpdate";
import type { UpdateAttempt } from "./types";

vi.mock("node:timers/promises", () => ({
	setTimeout: (ms: number) =>
		new Promise((resolve) => {
			setTimeout(resolve, ms);
		}),
}));

const OLD = "0.1431.1.1";
const PACKED = "0.1432.0.1";
const PORT = 3100;
const PID = 4242;
const agentProfile = "assist-agent";
const browser = { id: "ab12cd", name: "Firefox 163.0", agentProfile };
const session = (id: string) => ({ agentProfile, session: `88-${id}` });

type Tab = { id: number; url: string; active: boolean };
type Sent = Record<string, unknown> & { id: string; type: string; op?: string };

/** An agent profile whose windows survive a restart, but not whose they are. */
function fakeFirefox(link: ReturnType<typeof createBrowserLink>) {
	const windows = new Map<string, Tab[]>();
	const sent: Sent[] = [];
	const held: Sent[] = [];
	let socket: EventEmitter | undefined;
	let nextTab = 1;

	const reply = (id: string, result: object) =>
		socket?.emit(
			"message",
			JSON.stringify({ type: "response", id, ok: true, result }),
		);

	function answer(message: Sent): void {
		sent.push(message);
		const { id, type, op, action, owner, to, tabId } = message;
		if (type === "adopt-windows" || op === "status")
			return void reply(id, { tabUrl: "" });
		if (op !== "tabs") return void held.push(message);
		const key = (owner as { session?: string })?.session ?? "shared";
		const tabs = windows.get(key) ?? [];
		if (action === "open")
			windows.set(key, [
				...tabs.map((tab) => ({ ...tab, active: false })),
				{ id: nextTab++, url: String(to), active: true },
			]);
		if (action === "close")
			windows.set(
				key,
				tabs.filter((tab) => tab.id !== tabId),
			);
		const now = windows.get(key) ?? [];
		reply(id, { tabUrl: "", tabs: action === "open" ? now.slice(-1) : now });
	}

	return {
		sent,
		windows,
		commands: () => sent.filter(({ op }) => op === "read"),
		connect(version: string): void {
			const ws = Object.assign(new EventEmitter(), {
				send: (data: string) =>
					queueMicrotask(() => answer(JSON.parse(data) as Sent)),
			});
			socket = ws;
			link.attach(ws as unknown as LinkSocket);
			ws.emit("message", JSON.stringify({ type: "hello", version, browser }));
		},
		disconnect(): void {
			socket?.emit("close");
			socket = undefined;
		},
		ask(id: string, wants: string): void {
			socket?.emit(
				"message",
				JSON.stringify({ type: "grant", id, state: "waiting", wants }),
			);
		},
		finishCommands(): void {
			for (const { id } of held.splice(0)) reply(id, { tabUrl: "", tree: "" });
		},
	};
}

describe("createExtensionUpdate", () => {
	let link: ReturnType<typeof createBrowserLink>;
	let firefox: ReturnType<typeof fakeFirefox>;
	let attempt: UpdateAttempt | undefined;
	let running: ProfileProcess;
	const quit = vi.fn<(pid: number) => Promise<boolean>>();
	const start = vi.fn<(profile: string) => Promise<string | undefined>>();

	const createUpdate = () =>
		createExtensionUpdate({
			port: PORT,
			profile: () => agentProfile,
			agent: link.agent,
			newerPacked: async (version) =>
				isNewerBuild(PACKED, version) ? PACKED : undefined,
			owners: async () => [{}, { session: "88-1" }, { session: "88-2" }],
			attempts: {
				get: () => attempt,
				set: (next) => {
					attempt = next;
				},
			},
			firefox: { processOf: async () => running, quit, start },
		});
	let update: ReturnType<typeof createUpdate>;

	const read = (id = "1", hasLeft?: () => boolean) =>
		link.request({ op: "read" }, 60_000, session(id), undefined, hasLeft);
	const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);
	/** Checks as often as the web server does. */
	async function checkFor(ms: number): Promise<void> {
		for (let passed = 0; passed < ms; passed += 5_000) {
			void update.tick();
			await pass(5_000);
		}
	}

	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(console, "log").mockImplementation(() => {});
		attempt = undefined;
		running = PID;
		link = createBrowserLink();
		firefox = fakeFirefox(link);
		quit.mockReset().mockImplementation(async () => {
			running = "none";
			firefox.disconnect();
			return true;
		});
		start.mockReset().mockImplementation(async () => {
			running = PID + 1;
			setTimeout(() => firefox.connect(OLD), 2_000);
			setTimeout(() => {
				firefox.disconnect();
				firefox.connect(PACKED);
			}, 6_000);
			return undefined;
		});
		update = createUpdate();
		firefox.connect(OLD);
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("restarts only the agent profile's own process, once it has settled", async () => {
		await checkFor(40_000);
		expect(quit).not.toHaveBeenCalled();
		await checkFor(30_000);
		expect(quit).toHaveBeenCalledExactlyOnceWith(PID);
		expect(start).toHaveBeenCalledExactlyOnceWith(agentProfile);
		expect(attempt).toMatchObject({ state: "done", version: PACKED });
		expect(await update.describe(PACKED)).toBeUndefined();
	});

	it("waits for a running command, then for a quiet moment", async () => {
		await pass(60_000);
		const reply = read("12");
		await checkFor(30_000);
		expect(quit).not.toHaveBeenCalled();
		expect(await update.describe(OLD)).toContain(
			"once the browser command in session 12 finishes",
		);
		firefox.finishCommands();
		await reply;
		void update.tick();
		await pass(0);
		expect(quit).not.toHaveBeenCalled();
		expect(await update.describe(OLD)).toContain("no browser command has run");
		await checkFor(20_000);
		expect(quit).toHaveBeenCalledOnce();
	});

	it("waits for the user to answer a request, and says so", async () => {
		await pass(60_000);
		const reply = read("3");
		await pass(0);
		firefox.ask(firefox.commands()[0].id, "act on github.com");
		await checkFor(30_000);
		expect(quit).not.toHaveBeenCalled();
		expect(await update.describe(OLD)).toContain(
			"once the user answers the request to let assist act on github.com in session 3",
		);
		firefox.finishCommands();
		await reply;
	});

	it("is not put off by status checks", async () => {
		await pass(60_000);
		for (let i = 0; i < 3; i++) {
			void link.request({ op: "status" }, 1_000, session("1"));
			await pass(0);
			await checkFor(5_000);
		}
		expect(quit).toHaveBeenCalledOnce();
	});

	it.each([
		{ by: "session", choice: session("1") },
		{ by: "browser id", choice: browser.id },
	])(
		"holds a command sent mid-restart by $by and runs it once on the new extension",
		async ({ choice }) => {
			await pass(60_000);
			void update.tick();
			await pass(1_000);
			expect(link.browsers()).toEqual([browser]);
			const reply = link.request({ op: "read" }, 60_000, choice);
			await pass(3_000);
			expect(firefox.commands()).toHaveLength(0);
			await pass(5_000);
			expect(firefox.commands()).toHaveLength(1);
			firefox.finishCommands();
			await expect(reply).resolves.toMatchObject({ ok: true, version: PACKED });
			expect(firefox.commands()).toHaveLength(1);
		},
	);

	it("does not run a held command that gave up waiting", async () => {
		await pass(60_000);
		void update.tick();
		await pass(1_000);
		const left = expect(read("1", () => true)).rejects.toMatchObject({
			status: 499,
		});
		await pass(10_000);
		await left;
		expect(firefox.commands()).toHaveLength(0);
	});

	it("marks each session's window with its owner and front tab, then has the new extension adopt them", async () => {
		firefox.windows.set("88-1", [
			{ id: 101, url: "https://a.example/", active: false },
			{ id: 102, url: "https://b.example/", active: true },
		]);
		await pass(60_000);
		await checkFor(15_000);
		const { code } = attempt as UpdateAttempt;
		const [, , mark] = firefox.windows.get("88-1") ?? [];
		expect(mark.url).toContain(`http://localhost:${PORT}/`);
		expect(windowMarker.read(mark.url)).toEqual({
			code,
			owner: { session: "88-1" },
			front: 1,
		});
		expect(firefox.windows.has("88-2")).toBe(false);
		expect(firefox.sent.at(-1)).toMatchObject({
			type: "adopt-windows",
			code,
			windows: 1,
		});
	});

	it("tries a build that never connects only once, and says that it failed", async () => {
		start.mockImplementation(async () => {
			running = PID + 1;
			setTimeout(() => firefox.connect(OLD), 2_000);
			return undefined;
		});
		await pass(60_000);
		await checkFor(300_000);
		expect(quit).toHaveBeenCalledOnce();
		expect(start).toHaveBeenCalledOnce();
		const failed = `Firefox restarted, but was still connected with v${OLD} 90s later`;
		expect(await update.describe(OLD)).toContain(failed);
		expect(update.failure()).toContain(failed);
		const reply = read();
		await pass(0);
		firefox.finishCommands();
		await expect(reply).resolves.toMatchObject({ ok: true, version: OLD });

		update = createUpdate();
		await checkFor(60_000);
		expect(quit).toHaveBeenCalledOnce();

		firefox.connect(PACKED);
		await checkFor(5_000);
		expect(update.failure()).toBeUndefined();
	});

	it("leaves windows as they were when Firefox does not quit", async () => {
		const tabs = [{ id: 101, url: "https://a.example/", active: true }];
		firefox.windows.set("88-1", tabs);
		quit.mockResolvedValue(false);
		await pass(60_000);
		await checkFor(30_000);
		expect(start).not.toHaveBeenCalled();
		expect(firefox.windows.get("88-1")?.map(({ url }) => url)).toEqual([
			"https://a.example/",
		]);
		expect(await update.describe(OLD)).toContain("Firefox did not quit");
	});

	it("releases held commands with an error when Firefox does not start again", async () => {
		start.mockImplementation(async () => {
			await new Promise((resolve) => {
				setTimeout(resolve, 2_000);
			});
			return "exit code 1";
		});
		await pass(60_000);
		void update.tick();
		await pass(1_000);
		const failed = expect(read()).rejects.toMatchObject({ status: 503 });
		await pass(5_000);
		await failed;
		expect(update.failure()).toContain(
			"could not be started again: exit code 1",
		);
	});

	it.each([
		{ process: "unknown", says: "can't be identified" },
		{ process: "none", says: "can't be identified" },
		{ process: "unquittable", says: "can't be quit normally" },
	] as const)(
		"leaves Firefox running and says so when the profile's process is $process",
		async ({ process, says }) => {
			running = process;
			await pass(60_000);
			await checkFor(10_000);
			expect(quit).not.toHaveBeenCalled();
			expect(start).not.toHaveBeenCalled();
			expect(attempt).toBeUndefined();
			expect(await update.describe(OLD)).toContain(says);
		},
	);

	it("looks for the process again only once a minute, and restarts once it is found", async () => {
		running = "unknown";
		await pass(60_000);
		await checkFor(10_000);
		running = PID;
		await checkFor(40_000);
		expect(quit).not.toHaveBeenCalled();
		await checkFor(30_000);
		expect(quit).toHaveBeenCalledExactlyOnceWith(PID);
	});

	it("starts nothing when the agent profile is not running", async () => {
		firefox.disconnect();
		running = "none";
		await checkFor(120_000);
		expect(start).not.toHaveBeenCalled();
		expect(attempt).toBeUndefined();
	});

	it("leaves an agent profile that already has the packed build alone", async () => {
		firefox.disconnect();
		firefox.connect(PACKED);
		await checkFor(120_000);
		expect(quit).not.toHaveBeenCalled();
	});

	describe("after the web server stopped part way through", () => {
		const interrupted = (): UpdateAttempt => ({
			profile: agentProfile,
			version: PACKED,
			state: "restarting",
			at: Date.now(),
			port: PORT,
			browser,
			pid: PID,
			code: "c0de",
			windows: 1,
		});
		beforeEach(() => {
			firefox.disconnect();
			attempt = interrupted();
		});

		it.each([
			{
				when: "Firefox had quit",
				process: "none" as const,
				quits: 0,
				starts: 1,
			},
			{ when: "it was still quitting", process: PID, quits: 1, starts: 1 },
			{ when: "it had started again", process: PID + 1, quits: 0, starts: 0 },
		])("finishes when $when", async ({ process, quits, starts }) => {
			running = process;
			if (!starts) setTimeout(() => firefox.connect(PACKED), 3_000);
			void update.resume();
			await pass(15_000);
			expect(quit).toHaveBeenCalledTimes(quits);
			expect(start).toHaveBeenCalledTimes(starts);
			expect(attempt?.state).toBe("done");
			expect(firefox.sent.at(-1)).toMatchObject({ type: "adopt-windows" });
		});

		it("starts nothing long afterwards", async () => {
			running = "none";
			await pass(6 * 60_000);
			await update.resume();
			expect(start).not.toHaveBeenCalled();
			expect(attempt?.state).toBe("failed");
		});

		it("leaves it to the web server that began it", async () => {
			attempt = { ...interrupted(), port: 4000 };
			await update.resume();
			expect(start).not.toHaveBeenCalled();
			expect(attempt.state).toBe("restarting");
		});
	});
});
