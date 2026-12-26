import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { browserLink } from "./browserLink";
import { browserRelay } from "./browserRelay";

vi.mock("./browserLink", () => ({ browserLink: { request: vi.fn() } }));

const SECRET = "hunter2-Sup3rSecret";

async function post(body: unknown) {
	const server = createServer((req, res) => void browserRelay(req, res));
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	try {
		const response = await fetch(`http://127.0.0.1:${port}/api/browser`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});
		return { status: response.status, text: await response.text() };
	} finally {
		server.close();
	}
}

const signin = {
	op: "signin",
	host: "www.jbhifi.com.au",
	username: "me@example.com",
	password: SECRET,
	doing: "Signing in to JB Hi-Fi",
	browser: { agentProfile: "assist-agent" },
};

function captureConsole() {
	const lines: string[] = [];
	const record = (...args: unknown[]) => void lines.push(args.join(" "));
	for (const method of ["log", "error", "warn", "info"] as const)
		vi.spyOn(console, method).mockImplementation(record);
	return lines;
}

describe("browserRelay signin", () => {
	afterEach(() => vi.restoreAllMocks());

	it("hands the credentials to the extension without logging or echoing them", async () => {
		const lines = captureConsole();
		vi.mocked(browserLink.request).mockResolvedValue({
			ok: true,
			result: { tabUrl: "https://www.jbhifi.com.au/", filled: ["password"] },
			version: "1",
		});
		const { status, text } = await post(signin);
		expect(status).toBe(200);
		expect(vi.mocked(browserLink.request).mock.calls[0][0]).toMatchObject({
			op: "signin",
			password: SECRET,
		});
		expect(text).not.toContain(SECRET);
		expect(lines.join("\n")).not.toContain(SECRET);
	});

	it("does not echo the credentials when the extension fails", async () => {
		const lines = captureConsole();
		vi.mocked(browserLink.request).mockRejectedValue(new Error("no link"));
		const { status, text } = await post(signin);
		expect(status).toBe(500);
		expect(text).not.toContain(SECRET);
		expect(lines.join("\n")).not.toContain(SECRET);
	});

	it("refuses a malformed signin without echoing it", async () => {
		const { status, text } = await post({ ...signin, host: "" });
		expect(status).toBe(400);
		expect(text).not.toContain(SECRET);
	});

	it("refuses credentials sent without the host they are for", async () => {
		vi.mocked(browserLink.request).mockClear();
		const { host: _host, ...withoutHost } = signin;
		const { status, text } = await post({ ...withoutHost, frame: "ref_7" });
		expect(status).toBe(400);
		expect(text).not.toContain(SECRET);
		expect(browserLink.request).not.toHaveBeenCalled();
	});

	it("refuses a one-time code sent without the host it is for", async () => {
		vi.mocked(browserLink.request).mockClear();
		const { status, text } = await post({
			op: "signin",
			code: "492817",
			browser: signin.browser,
		});
		expect(status).toBe(400);
		expect(text).not.toContain("492817");
		expect(browserLink.request).not.toHaveBeenCalled();
	});

	it("hands a one-time code and its ref override to the extension without logging it", async () => {
		const lines = captureConsole();
		vi.mocked(browserLink.request).mockClear();
		vi.mocked(browserLink.request).mockResolvedValue({
			ok: true,
			result: { tabUrl: "https://www.jbhifi.com.au/", filled: ["code"] },
			version: "1",
		});
		const { status, text } = await post({
			...signin,
			code: "492817",
			codeRef: "ref_5",
		});
		expect(status).toBe(200);
		expect(vi.mocked(browserLink.request).mock.calls[0][0]).toMatchObject({
			code: "492817",
			codeRef: "ref_5",
		});
		expect(text).not.toContain("492817");
		expect(lines.join("\n")).not.toContain("492817");
	});

	it("passes on a frame lookup and the ref overrides", async () => {
		vi.mocked(browserLink.request).mockClear();
		vi.mocked(browserLink.request).mockResolvedValue({
			ok: true,
			result: { tabUrl: "https://shop.test/", host: "pay.test", filled: [] },
			version: "1",
		});
		const lookup = {
			op: "signin",
			frame: "ref_7",
			doing: signin.doing,
			browser: signin.browser,
		};
		expect((await post(lookup)).status).toBe(200);
		expect((await post({ ...signin, passwordRef: "ref_9" })).status).toBe(200);
		const [[first], [second]] = vi.mocked(browserLink.request).mock.calls;
		expect(first).toMatchObject({ op: "signin", frame: "ref_7" });
		expect(second).toMatchObject({ passwordRef: "ref_9", password: SECRET });
	});
});
