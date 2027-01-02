import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveJson } from "../../../shared/loadJson";
import { itemHosts } from "./itemHosts";
import { loginItemId } from "./loginItemId";

const ACCOUNTS = [
	{ url: "my.1password.com", user_uuid: "MY1" },
	{ url: "work.1password.com", user_uuid: "WORK1" },
];

const op = async (args: string[]) => {
	if (args[0] === "account") return JSON.stringify(ACCOUNTS);
	expect(args).not.toContain("--reveal");
	if (args[2] === "Shop" && args.at(-1) === "WORK1")
		return JSON.stringify({
			id: "shop1",
			urls: [{ href: "https://www.shop.example/signin" }],
		});
	throw new Error(`"${args[2]}" isn't an item.`);
};

const NOWHERE =
	'no 1Password item "Gone" in my.1password.com or work.1password.com';

describe("a configured login's item", () => {
	beforeEach(() => {
		vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", "");
		saveJson("browser-login-hosts.json", {});
	});
	afterEach(() => vi.unstubAllEnvs());

	it("has its ID found in the second account", async () => {
		expect(await loginItemId(op, "Shop")).toBe("shop1");
		await expect(loginItemId(op, "Gone")).rejects.toThrow(NOWHERE);
	});

	it("has its websites found in the second account", async () => {
		const known = await itemHosts(["Shop", "Gone"], () => op);
		expect(known.get("Shop")?.hosts).toEqual(["shop.example"]);
		expect(known.get("Gone")?.error).toBe(NOWHERE);
	});
});
