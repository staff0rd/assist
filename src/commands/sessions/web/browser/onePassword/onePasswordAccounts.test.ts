import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OpLockedError } from "../../../../browser/signin/OpLockedError";
import { sendSigninToFirefox } from "../sendSigninToFirefox";
import { listOnePasswordLogins } from "./listOnePasswordLogins";
import { onePasswordCli } from "./onePasswordCli";
import { signInWithOnePassword } from "./signInWithOnePassword";

vi.mock("./onePasswordCli", () => ({ onePasswordCli: vi.fn() }));
vi.mock("./refusesOnePassword", () => ({
	refusesOnePassword: async () => false,
}));
vi.mock("../sendSigninToFirefox", () => ({
	sendSigninToFirefox: vi.fn(async () => ({ status: 200, body: {} })),
}));

const discord = (id: string, title: string, vault: string) => ({
	id,
	title,
	vault: { name: vault },
	urls: [{ href: "https://discord.com" }],
	fields: [{ purpose: "PASSWORD", value: `password of ${id}` }],
});
const held: Record<string, ReturnType<typeof discord>> = {
	MY1: discord("d1", "Discord", "Private"),
	WORK1: discord("d2", "Discord community", "Shared"),
};
let locked: string[];

async function post(
	handle: (req: IncomingMessage, res: ServerResponse) => Promise<void>,
	body: object,
) {
	const req = Readable.from([Buffer.from(JSON.stringify(body))]);
	const res = { writeHead: vi.fn(), setHeader: vi.fn(), end: vi.fn() };
	await handle(
		req as unknown as IncomingMessage,
		res as unknown as ServerResponse,
	);
	return JSON.parse(String(res.end.mock.calls[0][0]));
}

describe("1Password with two accounts", () => {
	beforeEach(() => {
		locked = [];
		vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", "");
		vi.mocked(onePasswordCli).mockReturnValue(async (args) => {
			if (args[0] === "account")
				return JSON.stringify([
					{ url: "my.1password.com", user_uuid: "MY1" },
					{ url: "work.1password.com", user_uuid: "WORK1" },
				]);
			const account = args[args.indexOf("--account") + 1];
			if (locked.includes(account)) throw new OpLockedError("locked");
			const item = held[account];
			if (args[1] === "list") return JSON.stringify([item]);
			if (args[2] !== item?.id) throw new Error("isn't an item");
			return JSON.stringify(item);
		});
	});
	afterEach(() => vi.unstubAllEnvs());

	it("offers the site's logins from both, without their values", async () => {
		const offered = await post(listOnePasswordLogins, { host: "discord.com" });
		expect(offered).toEqual({
			logins: [
				{
					id: "d1",
					title: "Discord",
					vault: "Private",
					account: { id: "MY1", name: "my.1password.com" },
				},
				{
					id: "d2",
					title: "Discord community",
					vault: "Shared",
					account: { id: "WORK1", name: "work.1password.com" },
				},
			],
			searched: ["my.1password.com", "work.1password.com"],
			warnings: [],
		});
	});

	it("offers one account's logins when the other is locked", async () => {
		locked = ["WORK1"];
		const offered = await post(listOnePasswordLogins, { host: "discord.com" });
		expect(offered).toMatchObject({
			logins: [{ id: "d1" }],
			warnings: [
				"work.1password.com was not searched, because it was not unlocked.",
			],
		});
	});

	it("reads the chosen login from its own account", async () => {
		await post(signInWithOnePassword, {
			request: "r1",
			host: "discord.com",
			login: "d2",
			account: "WORK1",
			fields: ["password"],
		});
		expect(sendSigninToFirefox).toHaveBeenCalledWith({
			request: "r1",
			host: "discord.com",
			values: { password: "password of d2" },
		});
	});

	it("refuses an account that reads as an option", async () => {
		const answer = await post(signInWithOnePassword, {
			request: "r1",
			host: "discord.com",
			login: "d2",
			account: "--debug",
			fields: ["password"],
		});
		expect(answer).toEqual({ error: "Invalid sign-in" });
	});
});
