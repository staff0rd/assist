import { execFileSync } from "node:child_process";
import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	renameSync,
	rmSync,
	utimesSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../test/mothers/makeSession";
import type { AssistConfig } from "../shared/types";
import type { Session } from "./sessions/daemon/createSession";
import type { PreviewRequest } from "./sessions/shared/requestPreviewDecision";

const state = vi.hoisted(() => ({
	restricted: "",
	globs: undefined as string[] | undefined,
	request: vi.fn(),
	notify: vi.fn<(shown: { title: string; message: string }) => boolean>(),
}));

vi.mock("./codeComment/getRestrictedDir", () => ({
	getRestrictedDir: () => state.restricted,
}));
vi.mock("../shared/loadConfig", () => ({
	loadConfig: () => ({ docs: { requireApproval: state.globs } }),
}));
vi.mock("./sessions/shared/deferToDaemon", () => ({
	deferToDaemon: () => Promise.resolve(false),
}));
vi.mock("./sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: state.request,
}));
vi.mock("./notify/showNotification", () => ({
	showNotification: state.notify,
}));
vi.mock("./sessions/daemon/requestDaemonReply", () => ({
	requestDaemonReply: () => Promise.resolve(undefined),
}));
vi.mock("./sessions/shared/resolveNodeName", () => ({
	resolveNodeName: () => "laptop",
}));
vi.mock("./sessions/daemon/daemonLog", () => ({ daemonLog: vi.fn() }));
vi.mock("./sessions/daemon/yoloEnabled", () => ({ yoloEnabled: () => false }));
vi.mock("./sessions/daemon/autopilot/autopilotScheduler", () => ({
	autopilotScheduler: { reportFailure: vi.fn() },
}));

import { askDocs } from "./askDocs";
import { sweepRestrictedDir } from "./codeComment/sweepRestrictedDir";
import { refuseUnapprovedDocs } from "./commit/refuseUnapprovedDocs";
import { confirmDocsApproval } from "./docsApproval/confirmDocsApproval";
import { PrPreviewCoordinator } from "./sessions/daemon/PrPreviewCoordinator";

const PAGE = "docs/guide/intro.md";
let base: string;
let repo: string;
let cwd: string;
let out: string[];

function git(...args: string[]): string {
	return execFileSync(
		"git",
		["-c", "user.name=t", "-c", "user.email=t@t", ...args],
		{ cwd, encoding: "utf8", stdio: "pipe" },
	);
}

function write(path: string, text: string): void {
	mkdirSync(dirname(join(cwd, path)), { recursive: true });
	writeFileSync(join(cwd, path), text);
}

function makeRepo(name: string): string {
	cwd = join(base, name);
	mkdirSync(cwd);
	git("init", "-q", "-b", "main");
	write(PAGE, "one\n");
	write("docs/guide/old.md", "old\n");
	write("src/a.ts", "a\n");
	git("add", ".");
	git("commit", "-qm", "init");
	return cwd;
}

async function ask(
	actAsUser: (coord: PrPreviewCoordinator, requestId: string) => void,
	session: Partial<Session> = {},
): Promise<PreviewRequest> {
	const sessions = new Map([["s1", makeSession({ id: "s1", ...session })]]);
	const coord = new PrPreviewCoordinator(sessions, vi.fn());
	let sent: PreviewRequest | undefined;
	state.request.mockImplementation(async (request: PreviewRequest) => {
		sent = request;
		const replies: Record<string, unknown>[] = [];
		const client = { send: (data: string) => replies.push(JSON.parse(data)) };
		coord.set(client, structuredClone(request));
		if (replies.length === 0) actAsUser(coord, request.requestId);
		return replies[0];
	});
	await askDocs({ title: "Docs", body: "Preview: https://x.test/intro" });
	return sent as PreviewRequest;
}

const decide =
	(fields: Record<string, unknown>) =>
	(coord: PrPreviewCoordinator, requestId: string) =>
		coord.decide({ sessionId: "s1", requestId, ...fields });
const approve = decide({ decision: "approve" });

const commitCheck = () =>
	refuseUnapprovedDocs({
		docs: { requireApproval: state.globs },
	} as AssistConfig);

function refusal(): string {
	out = [];
	expect(commitCheck).toThrow("exit 1");
	const text = out.join("\n");
	expect(text).toContain("assist ask-docs");
	return text;
}

function expectRefused(...lines: string[]): void {
	const text = refusal();
	for (const line of lines) expect(text).toContain(line);
	expect(text).toContain("git restore --staged");
}

function approvalFiles(): string[] {
	return readdirSync(state.restricted, { recursive: true })
		.map(String)
		.filter((f) => f.endsWith(".json"));
}

beforeEach(() => {
	base = mkdtempSync(join(tmpdir(), "assist-ask-docs-"));
	state.restricted = join(base, "restricted");
	mkdirSync(state.restricted);
	state.globs = ["docs/guide/**"];
	out = [];
	const log = (line: unknown) => void out.push(String(line));
	vi.spyOn(console, "log").mockImplementation(log);
	vi.spyOn(console, "error").mockImplementation(log);
	vi.spyOn(process, "cwd").mockImplementation(() => cwd);
	vi.spyOn(process, "exit").mockImplementation((code) => {
		throw new Error(`exit ${code}`);
	});
	state.request.mockClear();
	state.notify.mockReset().mockReturnValue(true);
	process.exitCode = undefined;
	vi.stubEnv("ASSIST_SESSION", "1");
	vi.stubEnv("ASSIST_SESSION_ID", "s1");
	vi.stubEnv("ASSIST_BACKLOG_ITEM_ID", "");
	repo = makeRepo("repo");
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllEnvs();
	process.exitCode = undefined;
	rmSync(base, { recursive: true, force: true });
});

describe("approving docs pages", () => {
	it.each(["", "1"])(
		"refuses a changed page until the user approves it (backlog item '%s')",
		async (item) => {
			vi.stubEnv("ASSIST_BACKLOG_ITEM_ID", item);
			write(PAGE, "two\n");
			git("add", ".");
			expectRefused(`${PAGE} (changed)`);

			await ask(approve);

			expect(commitCheck).not.toThrow();
		},
	);

	it("shows the agent's text, then every changed page and only those", async () => {
		write(PAGE, "two\n");
		write("docs/guide/new.md", "new\n");
		write("docs/other.md", "x\n");
		write("src/a.ts", "b\n");
		rmSync(join(cwd, "docs/guide/old.md"));

		const { body, kind } = await ask(approve);

		expect(kind).toBe("ask");
		expect(body).toBe(
			[
				"Preview: https://x.test/intro\n",
				"## Pages this approves\n",
				"- `docs/guide/intro.md` (changed)",
				"- `docs/guide/new.md` (added)",
				"- `docs/guide/old.md` (deleted)",
			].join("\n"),
		);
		git("add", ".");
		expect(commitCheck).not.toThrow();
	});

	it("leaves the real index alone", async () => {
		write(PAGE, "two\n");
		await ask(approve);
		expect(git("diff", "--cached", "--name-only")).toBe("");
	});

	it("prints the comments left on an approval", async () => {
		write(PAGE, "two\n");
		await ask(
			decide({
				decision: "approve",
				comments: [{ quote: "two", note: "say three" }],
			}),
		);
		expect(out.join("\n")).toContain("say three");
	});

	it.each([
		["rejected", { decision: "reject", reason: "no" }],
		["closed", { decision: "reject", dismissed: true }],
		["closed as an approval", { decision: "approve", dismissed: true }],
	])("records nothing when %s", async (_name, decision) => {
		write(PAGE, "two\n");
		await expect(ask(decide(decision))).rejects.toThrow("exit 1");
		expect(approvalFiles()).toEqual([]);
		git("add", ".");
		expectRefused(PAGE);
	});

	it("rejects when the approval cannot be saved", async () => {
		write(PAGE, "two\n");
		writeFileSync(join(state.restricted, "docs-approvals"), "");
		await expect(ask(approve)).rejects.toThrow("exit 1");
		expect(out.join("\n")).toContain("could not save the approval");
	});

	it("refuses a page edited after approval, until approved again", async () => {
		write(PAGE, "two\n");
		await ask(approve);
		write(PAGE, "six\n");
		git("add", ".");
		expectRefused(PAGE);
		await ask(approve);
		expect(commitCheck).not.toThrow();
	});

	it("refuses a page edited while the pane is open", async () => {
		write(PAGE, "two\n");
		await ask((coord, requestId) => {
			write(PAGE, "six\n");
			approve(coord, requestId);
		});
		git("add", ".");
		expectRefused(PAGE);
	});

	it("sees an edit made right after staging, as large as the staged one", async () => {
		write(PAGE, "two\n");
		git("add", ".");
		write(PAGE, "six\n");
		await ask(approve);
		expectRefused(PAGE);
		git("add", ".");
		expect(commitCheck).not.toThrow();
	});

	it("needs a deletion approved, for the content it deletes", async () => {
		git("rm", "-q", PAGE);
		expectRefused(`${PAGE} (deleted)`);
		await ask(approve);
		expect(commitCheck).not.toThrow();

		git("reset", "-q", "--hard");
		write(PAGE, "two\n");
		git("commit", "-qam", "change");
		git("rm", "-q", PAGE);
		expectRefused(`${PAGE} (deleted)`);
	});

	it("treats a rename as a delete and an add", async () => {
		renameSync(join(cwd, PAGE), join(cwd, "docs/guide/start.md"));
		git("add", ".");
		expectRefused(`${PAGE} (deleted)`, "docs/guide/start.md (added)");
		await ask(approve);
		expect(commitCheck).not.toThrow();
	});

	it("checks the old path of a page renamed out of the protected folder", () => {
		git("mv", PAGE, "docs/intro.md");
		expectRefused(`${PAGE} (deleted)`);
	});

	it("is not invalidated by line-ending conversion", async () => {
		git("config", "core.autocrlf", "true");
		write(PAGE, "two\r\n");
		await ask(approve);
		git("add", ".");
		expect(commitCheck).not.toThrow();
	});

	it("works from a subfolder and with non-ASCII names", async () => {
		write("docs/guide/café page.md", "x\n");
		git("add", ".");
		cwd = join(repo, "docs");
		expectRefused("docs/guide/café page.md", '"guide/café page.md"');
		await ask(approve);
		expect(commitCheck).not.toThrow();
	});
});

describe("where an approval holds", () => {
	it("holds in another worktree but not in another repo", async () => {
		write(PAGE, "two\n");
		await ask(approve);

		git("worktree", "add", "-q", join(base, "tree"));
		cwd = join(base, "tree");
		write(PAGE, "two\n");
		git("add", ".");
		expect(commitCheck).not.toThrow();

		makeRepo("other");
		write(PAGE, "two\n");
		git("add", ".");
		expectRefused(PAGE);
	});

	it("outlives the sweep of the restricted folder", async () => {
		write(PAGE, "two\n");
		await ask(approve);
		git("add", ".");
		for (const path of readdirSync(state.restricted, { recursive: true }))
			utimesSync(join(state.restricted, String(path)), 1, 1);

		sweepRestrictedDir(state.restricted);

		expect(commitCheck).not.toThrow();
	});
});

describe("yolo and autopilot", () => {
	it.each<[string, Partial<Session>]>([
		["yolo", { yolo: true }],
		["autopilot", { autopilot: "root" }],
	])("%s approves the pages", async (_name, session) => {
		const user = vi.fn();
		write(PAGE, "two\n");
		await ask(user, session);
		git("add", ".");
		expect(user).not.toHaveBeenCalled();
		expect(commitCheck).not.toThrow();
	});

	it("waits for the user in an autopilot session with yolo off", async () => {
		write(PAGE, "two\n");
		const user = vi.fn((coord: PrPreviewCoordinator, requestId: string) => {
			expect(approvalFiles()).toEqual([]);
			approve(coord, requestId);
		});
		await ask(user, { autopilot: "root", yolo: false });
		expect(user).toHaveBeenCalled();
	});
});

describe("nothing to approve", () => {
	it("exits non-zero when docs.requireApproval is unset", async () => {
		state.globs = undefined;
		write(PAGE, "two\n");
		await expect(ask(approve)).rejects.toThrow("exit 1");
		expect(out.join("\n")).toContain("docs.requireApproval is not set");
		git("add", ".");
		expect(commitCheck).not.toThrow();
	});

	it("exits non-zero when no protected page changed", async () => {
		write("src/a.ts", "b\n");
		await expect(ask(approve)).rejects.toThrow("exit 1");
		expect(out.join("\n")).toContain("has changed");
		expect(state.request).not.toHaveBeenCalled();
	});

	it.each([{ title: "Docs" }, { body: "x" }])(
		"exits non-zero without both --title and --body",
		async (options) => {
			write(PAGE, "two\n");
			await expect(askDocs(options)).rejects.toThrow("exit 1");
			expect(out.join("\n")).toContain("are required");
		},
	);
});

describe("outside a web session", () => {
	const askInTerminal = () => askDocs({ title: "Docs", body: "Preview: x" });

	function sentPin(): string {
		const [{ message }] = state.notify.mock.lastCall ?? [{ message: "" }];
		return /ask-docs confirm (\d{3})$/.exec(message)?.[1] ?? "";
	}

	const approvedPages = () =>
		approvalFiles().filter((f) => f.startsWith("docs-approvals"));

	beforeEach(() => {
		vi.stubEnv("ASSIST_SESSION", "");
		write(PAGE, "two\n");
		git("add", ".");
	});

	it("prints the text and pages, and approves once the user confirms the pin", async () => {
		await askInTerminal();

		const text = out.join("\n");
		expect(text).toContain("Preview: x");
		expect(text).toContain(`- \`${PAGE}\` (changed)`);
		expect(text).not.toContain(sentPin());
		expect(state.notify.mock.lastCall?.[0].title).toContain("Docs (1 page)");
		expect(state.request).not.toHaveBeenCalled();
		expectRefused(PAGE);

		confirmDocsApproval(sentPin());

		expect(process.exitCode).toBeUndefined();
		expect(commitCheck).not.toThrow();
	});

	it("uses a pin once", async () => {
		await askInTerminal();
		confirmDocsApproval(sentPin());
		confirmDocsApproval(sentPin());
		expect(process.exitCode).toBe(1);
	});

	it("approves the pages as they were when asked", async () => {
		await askInTerminal();
		write(PAGE, "six\n");
		git("add", ".");
		confirmDocsApproval(sentPin());
		expectRefused(PAGE);
	});

	it("records nothing for an unknown pin", async () => {
		await askInTerminal();
		const other = sentPin() === "123" ? "124" : "123";
		confirmDocsApproval(other);
		expect(process.exitCode).toBe(1);
		expect(out.join("\n")).toContain("Nothing was approved");
		expect(approvedPages()).toEqual([]);
	});

	it("records nothing for an expired pin", async () => {
		await askInTerminal();
		const old = Date.now() / 1000 - 31 * 60;
		for (const file of approvalFiles())
			utimesSync(join(state.restricted, file), old, old);
		confirmDocsApproval(sentPin());
		expect(process.exitCode).toBe(1);
		expect(approvedPages()).toEqual([]);
	});

	it("exits non-zero and keeps no pin when the notification fails", async () => {
		state.notify.mockReturnValue(false);
		await expect(askInTerminal()).rejects.toThrow("exit 1");
		expect(approvalFiles()).toEqual([]);
	});
});

describe("concluding a merge", () => {
	function commitOn(branch: string, change: () => void): void {
		git("checkout", "-q", branch);
		change();
		git("add", "-A");
		git("commit", "-qm", branch);
	}

	function merge(theirs: () => void, ours: () => void): void {
		git("branch", "other");
		commitOn("other", theirs);
		commitOn("main", ours);
		try {
			git("merge", "--no-commit", "other");
		} catch {}
	}

	it("needs no approval for pages the other side added, changed or deleted", () => {
		merge(
			() => {
				write(PAGE, "theirs\n");
				write("docs/guide/new.md", "new\n");
				rmSync(join(cwd, "docs/guide/old.md"));
			},
			() => write("src/a.ts", "b\n"),
		);
		expect(git("diff", "--cached", "--name-only")).toContain(PAGE);
		expect(commitCheck).not.toThrow();
	});

	it.each(["ours", "theirs"])(
		"needs no approval for a conflict resolved to %s",
		(side) => {
			merge(
				() => write(PAGE, "theirs\n"),
				() => write(PAGE, "ours\n"),
			);
			git("checkout", `--${side}`, "--", PAGE);
			git("add", ".");
			expect(commitCheck).not.toThrow();
		},
	);

	it("needs approval for a conflict resolved to anything else, and only for that page", async () => {
		merge(
			() => {
				write(PAGE, "theirs\n");
				write("docs/guide/old.md", "theirs\n");
			},
			() => write(PAGE, "ours\n"),
		);
		write(PAGE, "both\n");

		const { body } = await ask(decide({ decision: "approve" }));
		expect(body).toContain(`- \`${PAGE}\` (changed)`);
		expect(body).not.toContain("old.md");
		git("add", ".");
		expect(commitCheck).not.toThrow();

		write(PAGE, "edited\n");
		git("add", ".");
		const text = refusal();
		expect(text).toContain(`${PAGE} (changed)`);
		expect(text).not.toContain("old.md");
		expect(text).not.toContain("git restore --staged");
	});

	it("needs approval for a page both sides changed that merged cleanly", () => {
		const lines = (first: string, last: string) =>
			[first, "2", "3", "4", "5", "6", "7", last, ""].join("\n");
		write(PAGE, lines("1", "8"));
		git("commit", "-qam", "long");
		merge(
			() => write(PAGE, lines("theirs", "8")),
			() => write(PAGE, lines("1", "ours")),
		);
		expect(git("diff", "--cached", "--name-only")).toContain(PAGE);
		expect(refusal()).toContain(`${PAGE} (changed)`);
	});
});
