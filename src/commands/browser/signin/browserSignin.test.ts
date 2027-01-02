import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
	BrowserRequest,
	SigninRequest,
	TabLogin,
} from "../../extension/browserLink/types";
import { requestBrowser } from "../requestBrowser";
import { browserSignin } from "./browserSignin";
import { createOpRunner } from "./createOpRunner";

vi.mock("../requestBrowser", () => ({ requestBrowser: vi.fn() }));
vi.mock("./createOpRunner", () => ({ createOpRunner: vi.fn() }));
vi.mock("../../../shared/loadConfig", () => ({
	loadConfig: () => ({ browser: { agentProfile: "assist-agent" } }),
}));

const SECRET = "hunter2-Sup3rSecret";
const USERNAME = "shopper@example.com";

const items = [
	{
		id: "pp1",
		title: "PayPal",
		vault: { name: "Private" },
		urls: [{ href: "https://www.paypal.com/signin" }],
	},
	{
		id: "au1",
		title: "JB Hi-Fi",
		vault: { name: "Private" },
		urls: [{ href: "https://www.jbhifi.com.au" }],
	},
	{
		id: "nz1",
		title: "JB Hi-Fi NZ",
		vault: { name: "Private" },
		urls: [{ href: "https://www.jbhifi.co.nz" }],
	},
];

const CODE = "492817";

const otpField = {
	id: "TOTP_abc",
	type: "OTP",
	label: "one-time password",
	value: "otpauth://totp/JB?secret=JBSWY3DPEHPK3PXP",
	totp: CODE,
};

function login(id: string, title: string) {
	return {
		id,
		title,
		vault: { name: "Private" },
		fields: [
			{ id: "username", purpose: "USERNAME", value: USERNAME },
			{ id: "password", purpose: "PASSWORD", value: SECRET },
			{ id: "notes", purpose: "NOTES", value: "" },
			...(id === "pp1" ? [otpField] : []),
		],
	};
}

const oneAccount = [{ url: "my.1password.com", user_uuid: "MY1" }];
const twoAccounts = [
	...oneAccount,
	{ url: "work.1password.com", user_uuid: "WORK1" },
];
let accounts: object[];
/** Leaves out the listing of accounts. */
const opCalls: string[][] = [];
const sent: BrowserRequest[] = [];
const output: string[] = [];

function relay(
	tabUrl: string,
	filled = ["username", "password"],
	frameHost = "www.paypal.com",
	login?: TabLogin,
) {
	vi.mocked(requestBrowser).mockImplementation((async (
		_target: unknown,
		request: BrowserRequest,
	) => {
		sent.push(request);
		if (request.op === "status")
			return {
				ok: true,
				result: { tabUrl, contentScript: true, login },
				version: "1",
			};
		const signin = request as SigninRequest;
		const host = signin.frame ? frameHost : "";
		return {
			ok: true,
			result: { tabUrl, host, filled: signin.host ? filled : [] },
			version: "1",
		};
	}) as unknown as typeof requestBrowser);
}

const options = {
	doing: "Signing in to JB Hi-Fi",
	server: "http://localhost:3100",
};

describe("browserSignin", () => {
	beforeEach(() => {
		vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", "");
		accounts = oneAccount;
		opCalls.length = 0;
		sent.length = 0;
		output.length = 0;
		vi.mocked(createOpRunner).mockReturnValue(async (args) => {
			if (args[0] === "account") return JSON.stringify(accounts);
			opCalls.push(args);
			if (args[1] === "list")
				return JSON.stringify(
					args.includes("WORK1")
						? [{ ...items[0], id: "work1", title: "PayPal work" }, items[2]]
						: items.slice(0, accounts.length > 1 ? 2 : 3),
				);
			const titles: Record<string, string> = {
				au1: "JB Hi-Fi",
				nz1: "JB Hi-Fi NZ",
				pp1: "PayPal",
			};
			const inWork = args[2] === "nz1" && accounts.length > 1;
			if (!titles[args[2]] || (inWork && !args.includes("WORK1")))
				throw new Error(`"${args[2]}" isn't an item.`);
			return JSON.stringify(login(args[2], titles[args[2]]));
		});
		const record = (...args: unknown[]) => void output.push(args.join(" "));
		vi.spyOn(console, "log").mockImplementation(record);
		vi.spyOn(console, "error").mockImplementation(record);
		vi.spyOn(process, "exit").mockImplementation((() => {
			throw new Error("exit");
		}) as never);
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
	});

	it("reads a login that is only in the second account from there", async () => {
		accounts = twoAccounts;
		relay("https://www.jbhifi.co.nz/login");
		await browserSignin(options);
		expect(opCalls.at(-1)).toEqual([
			"item",
			"get",
			"nz1",
			"--reveal",
			"--format",
			"json",
			"--account",
			"WORK1",
		]);
		expect(output).toContain(
			'filled username and password from 1Password item "JB Hi-Fi NZ" (work.1password.com, vault Private)',
		);
	});

	it("names the account of each candidate, and those searched when none matches", async () => {
		accounts = twoAccounts;
		relay("https://www.paypal.com/signin");
		await expect(browserSignin(options)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(
			/PayPal \(my\.1password\.com, vault Private, id pp1\)[\s\S]*PayPal work \(work\.1password\.com, vault Private, id work1\)/,
		);
		relay("https://example.org/login");
		await expect(browserSignin(options)).rejects.toThrow("exit");
		expect(output.join("\n")).toContain(
			"no 1Password Login item in my.1password.com or work.1password.com has a website on example.org",
		);
	});

	it("fills the tab from the item for its host and names the item and fields", async () => {
		relay("https://www.jbhifi.com.au/account/login");
		await browserSignin(options);
		expect(opCalls[1]).toEqual([
			"item",
			"get",
			"au1",
			"--reveal",
			"--format",
			"json",
		]);
		expect(sent[1]).toEqual({
			op: "signin",
			url: undefined,
			doing: options.doing,
			host: "www.jbhifi.com.au",
			username: USERNAME,
			password: SECRET,
		});
		expect(output).toContain(
			'filled username and password from 1Password item "JB Hi-Fi" (vault Private)',
		);
	});

	it("keeps the secret out of op's arguments, the output and the --doing text", async () => {
		relay("https://www.jbhifi.com.au/account/login");
		await browserSignin(options);
		expect(opCalls.flat().join(" ")).not.toContain(SECRET);
		expect(process.argv.join(" ")).not.toContain(SECRET);
		expect(output.join("\n")).not.toContain(SECRET);
		expect(output.join("\n")).not.toContain(USERNAME);
		expect(sent.map((request) => request.doing).join(" ")).not.toContain(
			SECRET,
		);
	});

	it("uses --item instead of matching the host", async () => {
		relay("https://www.jbhifi.com.au/account/login", ["password"]);
		await browserSignin({ ...options, item: "nz1" });
		expect(opCalls).toEqual([
			["item", "get", "nz1", "--reveal", "--format", "json"],
		]);
		expect(output).toContain(
			'filled password from 1Password item "JB Hi-Fi NZ" (vault Private)',
		);
	});

	it.each([
		["--item", "nz1", undefined],
		["the tab's login", undefined, { name: "nz", itemId: "nz1" }],
	])(
		"reads %s from the second account when it is only there",
		async (_from, item, tabLogin) => {
			accounts = twoAccounts;
			relay("https://www.jbhifi.co.nz/", ["password"], "", tabLogin);
			await browserSignin({ ...options, item });
			expect(opCalls.at(-1)?.slice(-2)).toEqual(["--account", "WORK1"]);
			expect(output).toContain(
				'filled password from 1Password item "JB Hi-Fi NZ" (work.1password.com, vault Private)',
			);
		},
	);

	it("fills nothing when --item is in no account", async () => {
		accounts = twoAccounts;
		relay("https://www.jbhifi.co.nz/");
		await expect(browserSignin({ ...options, item: "gone" })).rejects.toThrow(
			"exit",
		);
		expect(output.join("\n")).toContain(
			'no 1Password item "gone" in my.1password.com or work.1password.com',
		);
		expect(sent).toHaveLength(1);
	});

	it("uses the item of the login the tab was opened as, on any host of its sign-in", async () => {
		relay("https://login.idp.example/", ["password"], "", {
			name: "nz",
			itemId: "nz1",
		});
		await browserSignin(options);
		expect(opCalls).toEqual([
			["item", "get", "nz1", "--reveal", "--format", "json"],
		]);
		expect(sent[1]).toMatchObject({ host: "login.idp.example" });
	});

	it("prefers --item over the tab's login", async () => {
		relay("https://www.jbhifi.co.nz/", ["password"], "", {
			name: "nz",
			itemId: "nz1",
		});
		await browserSignin({ ...options, item: "au1" });
		expect(opCalls[0]?.[2]).toBe("au1");
	});

	it("keeps the tab's login out of another service's embedded page", async () => {
		relay(
			"https://www.jbhifi.com.au/checkout",
			["password"],
			"www.paypal.com",
			{
				name: "au",
				itemId: "au1",
			},
		);
		await browserSignin({ ...options, frame: "ref_7" });
		expect(opCalls[1]?.[2]).toBe("pp1");
	});

	it("exits non-zero listing the candidates when nothing matches", async () => {
		relay("https://www.jbhifi.co.uk/login");
		await expect(browserSignin(options)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(
			/no 1Password Login item has a website on www\.jbhifi\.co\.uk[\s\S]*JB Hi-Fi \(vault Private, id au1\)[\s\S]*JB Hi-Fi NZ \(vault Private, id nz1\)/,
		);
		expect(sent).toHaveLength(1);
		expect(opCalls).toHaveLength(1);
	});

	it("signs in to the page in --frame, matching items against its host", async () => {
		relay("https://www.jbhifi.com.au/checkout", ["username", "password"]);
		await browserSignin({ ...options, frame: "ref_7" });
		expect(sent[1]).toEqual({
			op: "signin",
			url: undefined,
			doing: options.doing,
			frame: "ref_7",
		});
		expect(opCalls[1]?.[2]).toBe("pp1");
		expect(sent[2]).toMatchObject({
			op: "signin",
			frame: "ref_7",
			host: "www.paypal.com",
			password: SECRET,
		});
		expect(output).toContain(
			'filled username and password in ref_7 (www.paypal.com) from 1Password item "PayPal" (vault Private)',
		);
	});

	it("passes --username-ref and --password-ref to the page", async () => {
		relay("https://www.jbhifi.com.au/account/login");
		await browserSignin({
			...options,
			usernameRef: "ref_3",
			passwordRef: "ref_4",
		});
		expect(sent[1]).toMatchObject({
			op: "signin",
			host: "www.jbhifi.com.au",
			usernameRef: "ref_3",
			passwordRef: "ref_4",
		});
	});

	it("sends the item's current one-time code and names it without printing it", async () => {
		relay("https://www.paypal.com/signin", ["code"]);
		await browserSignin({ ...options, codeRef: "ref_5" });
		expect(sent[1]).toMatchObject({
			op: "signin",
			host: "www.paypal.com",
			codeRef: "ref_5",
			code: CODE,
		});
		expect(output).toContain(
			'filled one-time code from 1Password item "PayPal" (vault Private)',
		);
		expect(output.join("\n")).not.toContain(CODE);
		expect(output.join("\n")).not.toContain("JBSWY3DPEHPK3PXP");
		expect(opCalls.flat().join(" ")).not.toContain(CODE);
	});

	it("sends no code for an item without a one-time password", async () => {
		relay("https://www.jbhifi.com.au/account/login");
		await browserSignin(options);
		expect(sent[1]).not.toHaveProperty("code");
	});

	it("refuses an embedded page that is not on a website before reading 1Password", async () => {
		relay("https://www.jbhifi.com.au/checkout", [], "");
		await expect(browserSignin({ ...options, frame: "ref_7" })).rejects.toThrow(
			"exit",
		);
		expect(output.join("\n")).toMatch(/ref_7 is not on a website/);
		expect(opCalls).toHaveLength(0);
	});

	it("refuses a tab that is not on a website", async () => {
		relay("about:blank");
		await expect(browserSignin(options)).rejects.toThrow("exit");
		expect(output.join("\n")).toMatch(/not on a website/);
		expect(opCalls).toHaveLength(0);
	});
});
