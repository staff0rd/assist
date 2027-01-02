// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://github.com/login"}
import { EventEmitter } from "node:events";
import { createServer, type RequestListener } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerBrowserProbes } from "../../extension/browserLink/answerBrowserProbes";
import { pageRefs } from "../../extension/browserLink/createRefMap";
import { answerRelayRequest } from "../../extension/browserLink/answerRelayRequest";
import { showMouseAt } from "../../extension/browserLink/showMouseAt";
import { runBrowserRequest } from "../../extension/browserLink/runBrowserRequest";
import type { BrowserRequest } from "../../extension/browserLink/types";
import type { PreviewOutcome } from "../../sessions/shared/PreviewOutcome";
import { requestPreviewDecision } from "../../sessions/shared/requestPreviewDecision";
import { sendDeferCommand } from "../../sessions/shared/sendDeferCommand";
import { answerBrowserPrompt } from "../../sessions/web/browser/answerBrowserPrompt";
import { browserLink } from "../../sessions/web/browser/browserLink";
import { browserRelay } from "../../sessions/web/browser/browserRelay";
import type * as Links from "../../sessions/web/browser/createBrowserLink";
import { resumeBrowserRequest } from "../../sessions/web/browser/resumeBrowserRequest";
import { listOnePasswordLogins } from "../../sessions/web/browser/onePassword/listOnePasswordLogins";
import { offerOnePassword } from "../../sessions/web/browser/onePassword/offerOnePassword";
import { signInWithOnePassword } from "../../sessions/web/browser/onePassword/signInWithOnePassword";
import { submitBrowserSignin } from "../../sessions/web/browser/submitBrowserSignin";
import { proxyToNode } from "../../sessions/web/proxyToNode";
import { resumedRequest } from "../resumedRequest";
import { browserSignin } from "./browserSignin";
import { createOpRunner } from "./createOpRunner";

vi.mock("../../sessions/web/browser/browserLink", async () => {
	const { createBrowserLink } = await vi.importActual<typeof Links>(
		"../../sessions/web/browser/createBrowserLink",
	);
	return { browserLink: createBrowserLink() };
});
vi.mock("../../sessions/shared/sendDeferCommand", () => ({
	sendDeferCommand: vi.fn(),
}));
vi.mock("../../sessions/shared/requestPreviewDecision", () => ({
	requestPreviewDecision: vi.fn(),
}));
vi.mock("../../sessions/signalBrowserPrompt", () => ({
	signalBrowserPrompt: () => () => {},
}));
vi.mock("../../sessions/daemon/readDaemonPidFile", () => ({
	readDaemonPidFile: () => 88,
}));
const links = vi.hoisted(() => [] as { name: string; url: string }[]);
vi.mock("../../../shared/loadConfig", () => ({
	loadConfig: () => ({
		browser: { agentProfile: "agent" },
		sessions: { links },
	}),
}));
vi.mock("../../extension/browserLink/signinTiming", () => ({
	signinTiming: { pollMs: 150, decideWithinMs: 1_500 },
}));
vi.mock("../../extension/browserLink/showMouseAt", () => ({
	showMouseAt: vi.fn(async () => undefined),
}));
vi.mock("./createOpRunner", () => ({ createOpRunner: vi.fn() }));

const USERNAME = "sam@example.com";
const PASSWORD = "hunter2-Sup3rSecret";

const routes: Record<string, RequestListener> = {
	"/api/browser": browserRelay,
	"/api/browser/resume": resumeBrowserRequest,
	"/api/browser/answer": answerBrowserPrompt,
	"/api/browser/signin": submitBrowserSignin,
};

const onePasswordRoutes: Record<string, RequestListener> = {
	"/api/browser/1password": offerOnePassword,
	"/api/browser/1password/logins": listOnePasswordLogins,
	"/api/browser/1password/signin": signInWithOnePassword,
};

/** One node's web server, which passes a `?node=` request on to that node. */
async function startNode(handlers: Record<string, RequestListener>) {
	const server = createServer(async (req, res) => {
		if (await proxyToNode(req, res)) return;
		const handler = handlers[req.url ?? ""];
		if (handler) return handler(req, res);
		res.writeHead(404).end();
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	return {
		url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
		stop: () => {
			server.closeAllConnections();
			server.close();
		},
	};
}

type Listener = (message: unknown) => unknown;

// why: a sign-in cut short by one test still holds its tab during the next
let nextTabId = 7;

/** Firefox with the extension's real background and page code, linked to the web server. */
function openFirefox({ outdated = false } = {}) {
	const tab = {
		id: nextTabId++,
		windowId: 1,
		active: true,
		url: "https://github.com/login",
		title: "Sign in to GitHub",
	};
	const page: Listener[] = [];
	const toServer: string[] = [];
	vi.stubGlobal("browser", {
		runtime: {
			getManifest: () => ({ version: "1.0.0" }),
			getURL: (path: string) => `https://x/${path}`,
			onMessage: { addListener: (l: Listener) => page.push(l) },
		},
		tabs: {
			query: async () => [tab],
			sendMessage: async (_tab: number, message: unknown) =>
				page.map((l) => l(message)).find((reply) => reply !== undefined),
		},
		windows: { getLastFocused: async () => ({ id: 1 }) },
		permissions: {
			contains: async () => true,
			getAll: async () => ({ origins: ["<all_urls>"] }),
		},
		storage: {
			local: {
				get: async () => ({ siteGrants: { "github.com": 1 } }),
				set: async () => undefined,
			},
		},
		scripting: { executeScript: async () => [] },
	});
	answerBrowserProbes();
	const server = new EventEmitter();
	const socket = {
		readyState: 1,
		send(data: string) {
			toServer.push(data);
			server.emit(
				"message",
				outdated ? data.replace(',"signinSteps":true', "") : data,
			);
		},
	} as unknown as WebSocket;
	browserLink.attach(
		Object.assign(server, {
			send: (data: string) =>
				void answerRelayRequest(socket, data, async () => undefined),
		}) as never,
	);
	server.emit(
		"message",
		JSON.stringify({
			type: "hello",
			version: "1.0.0",
			browser: { id: "a", name: "Firefox" },
		}),
	);
	return { tab, toServer, quit: () => server.emit("close") };
}

/** Shows the site's next page, at `path`. */
function goTo(path: string, html: string): void {
	history.replaceState(null, "", path);
	document.body.innerHTML = html;
}

/** What the site does when the form it shows is submitted. */
function onSubmit(respond: () => void): void {
	document.querySelector("form")?.addEventListener("submit", (event) => {
		event.preventDefault();
		respond();
	});
}

const CODE = "492817";
const CODE_PAGE = `<form><input id="otp" autocomplete="one-time-code"><button>Verify</button></form>`;

const input = (id: string) => document.getElementById(id) as HTMLInputElement;

/** Unlike a fixed low port, a port just released is refused at once on every machine. */
async function closedPortUrl(): Promise<string> {
	const server = createServer();
	await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
	const { port } = server.address() as AddressInfo;
	await new Promise((done) => server.close(done));
	return `http://127.0.0.1:${port}`;
}

describe("signing in to github.com from the preview pane", () => {
	let url = "";
	let stopServer = () => {};
	let firefox: ReturnType<typeof openFirefox>;
	let answerPane: (outcome: PreviewOutcome) => void;
	const printed: string[] = [];
	const submitted = vi.fn();

	beforeEach(async () => {
		vi.stubEnv("ASSIST_SESSION", "1");
		vi.stubEnv("ASSIST_SESSION_ID", "7");
		vi.stubEnv("ASSIST_DEFERRED_RUN", "");
		resumedRequest.reset();
		printed.length = 0;
		submitted.mockReset();
		for (const method of ["log", "error", "warn", "info", "debug"] as const)
			vi.spyOn(console, method).mockImplementation(
				(...args: unknown[]) => void printed.push(args.join(" ")),
			);
		vi.spyOn(process, "exit").mockImplementation((code) => {
			throw new Error(`exit ${code}`);
		});
		vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
		vi.mocked(createOpRunner).mockReset();
		vi.mocked(sendDeferCommand).mockReset();
		vi.mocked(requestPreviewDecision)
			.mockReset()
			.mockImplementation(
				() => new Promise((resolve) => (answerPane = resolve)),
			);
		history.replaceState(null, "", "/login");
		document.body.innerHTML = `
			<form>
				<input id="user" name="login" autocomplete="username">
				<input id="pass" type="password">
				<button>Sign in</button>
			</form>`;
		document.querySelector("form")?.addEventListener("submit", (event) => {
			event.preventDefault();
			submitted(input("user").value, input("pass").value);
			goTo("/", "<h1>Dashboard</h1>");
		});
		({ url, stop: stopServer } = await startNode({
			...routes,
			...onePasswordRoutes,
		}));
		firefox = openFirefox();
		refs = {};
	});
	afterEach(() => {
		firefox.quit();
		stopServer();
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
		vi.restoreAllMocks();
	});

	let refs: { usernameRef?: string; passwordRef?: string } = {};
	const signin = () =>
		browserSignin({
			server: url,
			browser: "a",
			doing: "Checking the build",
			...refs,
		});

	/** Runs the command as the agent does, then again as the daemon does, and waits for its form. */
	async function askToSignIn() {
		let daemonRun = Promise.resolve();
		vi.mocked(sendDeferCommand).mockImplementation(async ({ env }) => {
			vi.stubEnv("ASSIST_DEFERRED_RUN", "1");
			for (const [key, value] of Object.entries(env ?? {}))
				vi.stubEnv(key, value);
			resumedRequest.reset();
			daemonRun = signin();
			daemonRun.catch(() => undefined);
			return { accepted: true };
		});
		await expect(signin()).rejects.toThrow("exit");
		expect(process.exit).toHaveBeenCalledWith(75);
		await vi.waitFor(() => expect(requestPreviewDecision).toHaveBeenCalled());
		const [asked] = vi.mocked(requestPreviewDecision).mock.calls[0];
		return { result: daemonRun, asked, body: JSON.parse(asked.body) };
	}

	async function send(
		request: string,
		fields: object,
		origin = url,
		to = `${url}/api/browser/signin`,
	) {
		const response = await fetch(to, {
			method: "POST",
			headers: { "Content-Type": "application/json", Origin: origin },
			body: JSON.stringify({ request, ...fields }),
		});
		return { status: response.status, text: await response.text() };
	}

	const details = { username: USERNAME, password: PASSWORD };

	function expectNoValues(...more: string[]) {
		const places = [
			...printed,
			...more,
			...firefox.toServer,
			process.argv.join(" "),
			JSON.stringify(vi.mocked(requestPreviewDecision).mock.calls),
			JSON.stringify(vi.mocked(sendDeferCommand).mock.calls),
		].join("\n");
		expect(places).not.toContain(PASSWORD);
		expect(places).not.toContain(USERNAME);
		expect(places).not.toContain(CODE);
	}

	it("asks for the page's details, naming its real site, and ends the agent's command", async () => {
		const { asked, body } = await askToSignIn();
		expect(printed.join("\n")).toMatch(
			/asked to sign in to github\.com, in the session's web preview pane\. .*End your turn now/,
		);
		expect(asked).toMatchObject({
			sessionId: "7",
			kind: "browser-request",
			title: "Sign in to github.com?",
		});
		expect(body).toMatchObject({
			doing: "Checking the build",
			tab: "Sign in to GitHub",
			signin: { host: "github.com", fields: ["username", "password"] },
		});
		expect(createOpRunner).not.toHaveBeenCalled();
	});

	it("fills and submits the site's form, telling the agent only that it worked", async () => {
		const { result, body } = await askToSignIn();
		const sent = await send(body.signin.request, details);
		expect(sent).toEqual({ status: 200, text: '{"ok":true}' });
		await result;
		expect(submitted).toHaveBeenCalledExactlyOnceWith(USERNAME, PASSWORD);
		expect(printed).toContain("Signed in to github.com.");
		expect(createOpRunner).not.toHaveBeenCalled();
		expectNoValues(sent.text);
	});

	const asks = () =>
		vi.mocked(requestPreviewDecision).mock.calls.map(([asked, options]) => ({
			title: asked.title,
			key: options?.previewKey,
			signin: JSON.parse(asked.body).signin,
		}));

	/** Waits for the form that the user is shown next, in place of the last. */
	async function nextAsk() {
		const before = asks().length;
		await vi.waitFor(() => expect(asks().length).toBe(before + 1), 25_000);
		const [last, now] = asks().slice(-2);
		expect(now.key).toBe(last.key);
		expect(now.signin.request).toBe(last.signin.request);
		return now;
	}

	it("carries one submission over separate username and password pages", async () => {
		const sentUser = vi.fn();
		goTo(
			"/login",
			`<form><input id="user" autocomplete="username"><button>Next</button></form>`,
		);
		onSubmit(() => {
			sentUser(input("user").value);
			goTo(
				"/login/password",
				`<form><input id="pass" type="password"><button>Sign in</button></form>`,
			);
			onSubmit(() => {
				submitted(input("pass").value);
				goTo("/", "<h1>Dashboard</h1>");
			});
		});
		const { result, body } = await askToSignIn();
		expect(body.signin).toMatchObject({
			fields: ["username"],
			later: ["password"],
		});
		await send(body.signin.request, details);
		await result;
		expect(sentUser).toHaveBeenCalledExactlyOnceWith(USERNAME);
		expect(submitted).toHaveBeenCalledExactlyOnceWith(PASSWORD);
		expect(asks()).toHaveLength(1);
		expect(printed).toContain("Signed in to github.com.");
		expectNoValues();
	}, 30_000);

	it("asks for a one-time code in the same request", async () => {
		const codes: string[] = [];
		onSubmit(() => {
			goTo("/sessions/two-factor", CODE_PAGE);
			onSubmit(() => {
				codes.push(input("otp").value);
				goTo("/", "<h1>Dashboard</h1>");
			});
		});
		const { result, body } = await askToSignIn();
		await send(body.signin.request, details);
		const now = await nextAsk();
		expect(now).toMatchObject({
			title: "Enter the code for github.com",
			signin: { fields: ["code"] },
		});
		expect(now.signin.problem).toBeUndefined();
		await send(body.signin.request, { code: CODE });
		await result;
		expect(codes).toEqual([CODE]);
		expect(printed.filter((line) => /signed in/i.test(line))).toEqual([
			"Signed in to github.com.",
		]);
		expectNoValues();
	}, 30_000);

	it("clears a refused login and lets the user try again in the same request", async () => {
		const form = document.body.innerHTML;
		let refused = false;
		const answer = () => {
			const given = input("pass").value;
			submitted(given);
			if (given === PASSWORD) return goTo("/", "<h1>Dashboard</h1>");
			refused = true;
			goTo("/login", form);
			input("user").value = USERNAME;
			onSubmit(answer);
		};
		goTo("/login", form);
		onSubmit(answer);
		const { result, body } = await askToSignIn();
		await send(body.signin.request, { ...details, password: "wrong-one" });
		const now = await nextAsk();
		expect(refused).toBe(true);
		expect(now).toMatchObject({
			title: "Sign in to github.com?",
			signin: {
				fields: ["username", "password"],
				problem:
					"github.com did not accept those details. Check them and try again.",
			},
		});
		expect([input("user").value, input("pass").value]).toEqual(["", ""]);
		await send(body.signin.request, details);
		await result;
		expect(submitted.mock.calls).toEqual([["wrong-one"], [PASSWORD]]);
		expectNoValues();
	}, 40_000);

	it("ends, saying why, when the page shows neither success nor a known field", async () => {
		onSubmit(() => goTo("/login/approve", "<p>Approve it on your phone</p>"));
		const { result, body } = await askToSignIn();
		await send(body.signin.request, details);
		await expect(result).rejects.toThrow("exit 1");
		expect(printed.join("\n")).toContain(
			"the page shows neither that it worked nor a username, password or one-time code field",
		);
		expectNoValues();
	}, 30_000);

	it("declining a later step ends the request", async () => {
		onSubmit(() => goTo("/sessions/two-factor", CODE_PAGE));
		const { result, body } = await askToSignIn();
		await send(body.signin.request, details);
		await nextAsk();
		answerPane({ decision: "reject", answers: { browserAnswer: "deny" } });
		await expect(result).rejects.toThrow("exit 1");
		expect(printed.join("\n")).toContain("declined to sign in to github.com");
	}, 30_000);

	it("asks for what the page now shows when it changed while the user was typing", async () => {
		const { body } = await askToSignIn();
		goTo("/sessions/two-factor", CODE_PAGE);
		const sending = send(body.signin.request, details);
		const now = await nextAsk();
		expect((await sending).status).toBe(200);
		expect(now.signin).toMatchObject({
			fields: ["code"],
			problem: expect.stringContaining("nothing was filled"),
		});
		expectNoValues();
	}, 30_000);

	it("fills the fields named by ref, without reading 1Password", async () => {
		goTo(
			"/login",
			`<form><input id="member" name="membership"><input id="pin" name="pin"><button>Sign in</button></form>`,
		);
		onSubmit(() => {
			submitted(input("member").value, input("pin").value);
			goTo("/", "<h1>Dashboard</h1>");
		});
		refs = {
			usernameRef: pageRefs.refFor(input("member")),
			passwordRef: pageRefs.refFor(input("pin")),
		};
		const { result, body } = await askToSignIn();
		expect(body.signin.fields).toEqual(["username", "password"]);
		await send(body.signin.request, details);
		await result;
		expect(submitted).toHaveBeenCalledExactlyOnceWith(USERNAME, PASSWORD);
		expect(createOpRunner).not.toHaveBeenCalled();
		expectNoValues();
	}, 30_000);

	it("does not ask when a named ref is not on the page", async () => {
		refs = { passwordRef: "ref_999" };
		await expect(signin()).rejects.toThrow("exit 1");
		expect(printed.join("\n")).toContain("ref_999 is not on the page any more");
		expect(requestPreviewDecision).not.toHaveBeenCalled();
	});

	it.each([
		["read the page", { op: "snapshot" }, "Dashboard"],
		["read every console", { op: "console", all: true }, '"ok":true'],
	] as [string, BrowserRequest, string][])(
		"holds back a command that would %s meanwhile",
		async (_what, command, reads) => {
			const { body } = await askToSignIn();
			const sending = send(body.signin.request, details);
			await vi.waitFor(() => expect(submitted).toHaveBeenCalled());
			let read = "";
			const reading = runBrowserRequest(command).then((reply) => {
				read = JSON.stringify(reply);
			});
			await new Promise((resolve) => setTimeout(resolve, 300));
			expect(read).toBe("");
			await Promise.all([sending, reading]);
			expect(read).toContain(reads);
		},
	);

	it("fills nothing from a form for another site than the request now asks about", async () => {
		const { result, body } = await askToSignIn();
		const sent = await send(body.signin.request, {
			...details,
			host: "login.example.com",
		});
		expect(sent.status).toBe(409);
		expect(sent.text).toContain("and not login.example.com");
		expect(submitted).not.toHaveBeenCalled();
		expectNoValues(sent.text);
		answerPane({ decision: "reject", dismissed: true });
		await expect(result).rejects.toThrow("exit 1");
	});

	it.each([
		[
			"declines",
			{ decision: "reject", answers: { browserAnswer: "deny" } },
			"The user declined to sign in to github.com.",
		],
		[
			"closes the form",
			{ decision: "reject", dismissed: true },
			"without deciding",
		],
	] as [string, PreviewOutcome, string][])(
		"says so and fills nothing when the user %s",
		async (_how, outcome, says) => {
			const { result } = await askToSignIn();
			answerPane(outcome);
			await expect(result).rejects.toThrow("exit 1");
			expect(printed.join("\n")).toContain(says);
			expect(input("pass").value).toBe("");
			expect(submitted).not.toHaveBeenCalled();
		},
	);

	it("fills nothing once the tab is on another site, and leaves the request open", async () => {
		const { result, body } = await askToSignIn();
		firefox.tab.url = "https://github.com.evil.test/login";
		const sent = await send(body.signin.request, details);
		expect(sent.status).toBe(409);
		expect(sent.text).toContain(
			"no longer on github.com (it is on github.com.evil.test), so nothing was filled",
		);
		expect(input("pass").value).toBe("");
		expect(submitted).not.toHaveBeenCalled();
		expectNoValues(sent.text);
		answerPane({ decision: "reject", dismissed: true });
		await expect(result).rejects.toThrow("exit 1");
	});

	it("does not ask when the extension predates the form", async () => {
		firefox.quit();
		firefox = openFirefox({ outdated: true });
		await expect(signin()).rejects.toThrow("exit 1");
		expect(printed.join("\n")).toMatch(/too old .* Update it there/);
		expect(requestPreviewDecision).not.toHaveBeenCalled();
		expect(createOpRunner).not.toHaveBeenCalled();
	});

	it("takes details only from assist's own pages", async () => {
		const { body } = await askToSignIn();
		const sent = await send(
			body.signin.request,
			details,
			"https://evil.example",
		);
		expect(sent.status).toBe(403);
		expect(submitted).not.toHaveBeenCalled();
		expectNoValues(sent.text);
	});

	it.each([
		["the request is not open", "unknown", details, 404],
		["a value is not text", "unknown", { password: [PASSWORD] }, 400],
	])("echoes and logs nothing when %s", async (_why, id, fields, status) => {
		const sent = await send(id, fields);
		expect(sent.status).toBe(status);
		expectNoValues(sent.text);
	});

	const quitWhileFilling = () =>
		vi.mocked(showMouseAt).mockImplementationOnce(async () => {
			firefox.quit();
		});

	it("echoes and logs nothing when Firefox goes away while sending", async () => {
		const { result, body } = await askToSignIn();
		quitWhileFilling();
		const sent = await send(body.signin.request, details);
		expect(sent.status).toBe(502);
		await expect(result).rejects.toThrow("exit 1");
		expectNoValues(sent.text);
	});

	it("tells the agent it could not finish when Firefox goes away once the site was sent the details", async () => {
		const { result, body } = await askToSignIn();
		const sent = await send(body.signin.request, details);
		expect(sent.status).toBe(200);
		firefox.quit();
		await expect(result).rejects.toThrow("exit 1");
		expectNoValues(sent.text);
	});

	describe("with Fill from 1Password", () => {
		const SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
		const item = (id: string, title: string, website: string, otp = true) => ({
			id,
			title,
			vault: { name: "Work" },
			urls: [{ href: website }],
			fields: [
				{ purpose: "USERNAME", value: USERNAME },
				{ purpose: "PASSWORD", value: PASSWORD },
				...(otp
					? [
							{
								type: "OTP",
								value: `otpauth://totp/GitHub?secret=${SECRET}`,
								totp: CODE,
							},
						]
					: []),
			],
		});
		const items = [
			item("gh1", "GitHub", "https://github.com"),
			item("gh2", "GitHub personal", "github.com", false),
			item("ev1", "Bank", "https://bank.example"),
		];
		const opCalls: string[][] = [];

		beforeEach(() => {
			opCalls.length = 0;
			vi.mocked(createOpRunner).mockReturnValue(async (args) => {
				opCalls.push(args);
				if (args[0] === "account") return "[{}]";
				if (args[1] === "list")
					return JSON.stringify(items.map(({ fields: _, ...rest }) => rest));
				return JSON.stringify(items.find(({ id }) => id === args[2]));
			});
		});

		const post = async (path: string, body: object, at = url, origin = at) => {
			const response = await fetch(`${at}/api/browser/1password${path}`, {
				method: "POST",
				headers: { "Content-Type": "application/json", Origin: origin },
				body: JSON.stringify(body),
			});
			return { status: response.status, text: await response.text() };
		};
		const choose = (request: string, more: object = {}, at = url) =>
			post(
				"/signin",
				{
					request,
					host: "github.com",
					login: "gh1",
					fields: ["username", "password"],
					...more,
				},
				at,
			);
		const expectNoSecrets = (...more: string[]) => {
			expectNoValues(...more, opCalls.flat().join(" "));
			expect([...printed, ...more].join("\n")).not.toContain(SECRET);
		};

		it("offers it without asking for an unlock, unless op is missing", async () => {
			const offer = async () =>
				(await fetch(`${url}/api/browser/1password`)).json();
			expect(await offer()).toEqual({ usable: true });
			expect(opCalls).toEqual([["account", "list", "--format", "json"]]);
			vi.mocked(createOpRunner).mockImplementation(() => {
				throw new Error("could not find the 1Password CLI");
			});
			expect(await offer()).toEqual({
				usable: false,
				problem: "could not find the 1Password CLI",
			});
		});

		it("lists only the site's logins, by title and vault, with the named one preferred", async () => {
			const { text } = await post("/logins", {
				host: "github.com",
				item: "github personal",
			});
			expect(JSON.parse(text)).toEqual({
				logins: [
					{ id: "gh1", title: "GitHub", vault: "Work" },
					{ id: "gh2", title: "GitHub personal", vault: "Work" },
				],
				preferred: "gh2",
				searched: [],
				warnings: [],
			});
			const other = await post("/logins", { host: "github.com", item: "ev1" });
			expect(JSON.parse(other.text).preferred).toBeUndefined();
			expectNoSecrets(text);
		});

		it("tells only the pane why 1Password could not be read", async () => {
			vi.mocked(createOpRunner).mockReturnValue(async () => {
				throw new Error(`not signed in: ${USERNAME}`);
			});
			const { status, text } = await post("/logins", { host: "github.com" });
			expect(status).toBe(409);
			expect(text).toContain("not signed in");
			expectNoValues();
		});

		it("signs in with the chosen login, giving the pane and the agent no value or item", async () => {
			const { result, body } = await askToSignIn();
			const sent = await choose(body.signin.request);
			expect(sent).toEqual({ status: 200, text: '{"ok":true}' });
			await result;
			expect(submitted).toHaveBeenCalledExactlyOnceWith(USERNAME, PASSWORD);
			expect(printed.join("\n")).not.toMatch(/GitHub|gh1|Work/);
			expectNoSecrets(sent.text);
		});

		it("answers a later one-time code without opening 1Password again", async () => {
			const codes: string[] = [];
			onSubmit(() => {
				goTo("/sessions/two-factor", CODE_PAGE);
				onSubmit(() => {
					codes.push(input("otp").value);
					goTo("/", "<h1>Dashboard</h1>");
				});
			});
			const { result, body } = await askToSignIn();
			await choose(body.signin.request);
			await nextAsk();
			await choose(body.signin.request, { fields: ["code"] });
			await result;
			expect(codes).toEqual([expect.stringMatching(/^\d{6}$/)]);
			expect(opCalls).toHaveLength(1);
			expect(printed.join("\n")).not.toContain(codes[0]);
			expectNoSecrets();
		}, 30_000);

		it.each([
			[
				"the login is for another site",
				{ login: "ev1" },
				409,
				"is not for github.com",
			],
			[
				"the login lacks what is asked for",
				{ login: "gh2", fields: ["code"] },
				409,
				"has no one-time code",
			],
			[
				"the request is for another site than the form",
				{ login: "ev1", host: "bank.example" },
				409,
				"now asks for a sign-in to github.com and not bank.example",
			],
			["the login reads as an option", { login: "--help" }, 400, "Invalid"],
		])("fills nothing when %s", async (_why, more, status, says) => {
			const { body } = await askToSignIn();
			const sent = await choose(body.signin.request, more);
			expect(sent.status).toBe(status);
			expect(sent.text).toContain(says);
			expect(submitted).not.toHaveBeenCalled();
			expectNoSecrets(sent.text);
		});

		it("does not use 1Password for a page that is not assist's own", async () => {
			const sent = await post(
				"/logins",
				{ host: "github.com" },
				url,
				"https://evil.example",
			);
			expect(sent.status).toBe(403);
			expect(opCalls).toHaveLength(0);
		});

		it("signs in on a linked node with the 1Password of the computer the pane is on", async () => {
			const viewer = await startNode(onePasswordRoutes);
			links.push({ name: "peer", url });
			try {
				const { result, body } = await askToSignIn();
				const sent = await choose(
					body.signin.request,
					{ node: "peer" },
					viewer.url,
				);
				expect(sent).toEqual({ status: 200, text: '{"ok":true}' });
				await result;
				expect(submitted).toHaveBeenCalledExactlyOnceWith(USERNAME, PASSWORD);
				expectNoSecrets(sent.text);

				links[0].url = await closedPortUrl();
				const failed = await choose("gone", { node: "peer" }, viewer.url);
				expect(failed.status).toBe(502);
				expect(failed.text).toContain("peer unreachable");
				expectNoSecrets(failed.text);
			} finally {
				links.length = 0;
				viewer.stop();
			}
		});
	});

	describe("on a linked node", () => {
		let viewer: Awaited<ReturnType<typeof startNode>>;
		const sendFromViewer = (request: string, origin = viewer.url) =>
			send(
				request,
				details,
				origin,
				`${viewer.url}/api/browser/signin?node=peer`,
			);
		const logged = (prefix: string) =>
			printed.filter((line) => line.startsWith(prefix));

		beforeEach(async () => {
			viewer = await startNode({});
			links.push({ name: "peer", url });
		});
		afterEach(() => {
			links.length = 0;
			viewer.stop();
		});

		it.each([
			["a browser", () => viewer.url],
			["the iOS app", () => "capacitor://localhost"],
		])(
			"signs in from %s, logging no value on either node",
			async (_from, origin) => {
				const { result, body } = await askToSignIn();
				const sent = await sendFromViewer(body.signin.request, origin());
				expect(sent).toEqual({ status: 200, text: '{"ok":true}' });
				await result;
				expect(submitted).toHaveBeenCalledExactlyOnceWith(USERNAME, PASSWORD);
				await vi.waitFor(() => expect(logged("link-from ")).toHaveLength(1));
				expect(logged("link peer http: POST /api/browser/signin")).toHaveLength(
					1,
				);
				expectNoValues(sent.text);
			},
		);

		it("forwards nothing from a page that is not assist's own", async () => {
			const { body } = await askToSignIn();
			const sent = await sendFromViewer(
				body.signin.request,
				"https://evil.example",
			);
			expect(sent.status).toBe(403);
			expect(logged("link peer ")).toHaveLength(0);
			expect(submitted).not.toHaveBeenCalled();
			expectNoValues(sent.text);
		});

		it("says the node is unreachable and leaves the request open", async () => {
			const { result, body } = await askToSignIn();
			links[0].url = await closedPortUrl();
			const failed = await sendFromViewer(body.signin.request);
			expect(failed.status).toBe(502);
			expect(failed.text).toMatch(
				/peer unreachable: .*, so check the page in Firefox/,
			);
			expect(submitted).not.toHaveBeenCalled();

			links[0].url = url;
			const sent = await sendFromViewer(body.signin.request);
			expect(sent.status).toBe(200);
			await result;
			expectNoValues(failed.text, sent.text);
		});

		it("logs no value on either node when Firefox goes away while sending", async () => {
			const { result, body } = await askToSignIn();
			quitWhileFilling();
			const sent = await sendFromViewer(body.signin.request);
			expect(sent.status).toBe(502);
			await expect(result).rejects.toThrow("exit 1");
			expectNoValues(sent.text);
		});
	});
});
