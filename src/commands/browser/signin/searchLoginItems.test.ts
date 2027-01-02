import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OpLockedError } from "./OpLockedError";
import { searchLoginItems } from "./searchLoginItems";

const MY = {
	url: "my.1password.com",
	email: "sam@home.test",
	user_uuid: "MY1",
};
const WORK = {
	url: "work.1password.com",
	email: "sam@work.test",
	user_uuid: "WORK1",
};
const item = (id: string) => ({ id, title: id, vault: { name: "Private" } });

function fakeOp(
	accounts: object[],
	itemsOf: (account: string | undefined) => object[],
) {
	const calls: string[][] = [];
	const op = async (args: string[]) => {
		calls.push(args);
		if (args[0] === "account") return JSON.stringify(accounts);
		const at = args.indexOf("--account");
		return JSON.stringify(itemsOf(at === -1 ? undefined : args[at + 1]));
	};
	return { op, calls };
}

describe("searchLoginItems", () => {
	beforeEach(() => vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", ""));
	afterEach(() => vi.unstubAllEnvs());

	it("finds the logins of every account, keeping the account of each", async () => {
		const { op } = fakeOp([MY, WORK], (account) => [item(`in${account}`)]);
		expect(await searchLoginItems(op)).toMatchObject({
			items: [
				{ id: "inMY1", account: { id: "MY1", name: "my.1password.com" } },
				{ id: "inWORK1", account: { id: "WORK1", name: "work.1password.com" } },
			],
			searched: ["my.1password.com", "work.1password.com"],
			warnings: [],
		});
	});

	it("tells accounts at the same address apart by email", async () => {
		const other = { ...MY, email: "kim@home.test", user_uuid: "MY2" };
		const { op } = fakeOp([MY, other], () => [item("shared")]);
		const { items, searched } = await searchLoginItems(op);
		expect(searched).toEqual([
			"my.1password.com sam@home.test",
			"my.1password.com kim@home.test",
		]);
		expect(items).toHaveLength(1);
	});

	it("names no account when there is one", async () => {
		const { op, calls } = fakeOp([MY], () => [item("a")]);
		const { items, searched } = await searchLoginItems(op);
		expect(items[0]).not.toHaveProperty("account");
		expect(searched).toEqual([]);
		expect(calls.flat()).not.toContain("--account");
	});

	it("passes no account with a service account token", async () => {
		vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", "ops_x");
		const { op, calls } = fakeOp([MY, WORK], () => [item("a")]);
		expect((await searchLoginItems(op)).items).toHaveLength(1);
		expect(calls).toHaveLength(1);
		expect(calls.flat()).not.toContain("--account");
	});

	it.each([
		[
			new OpLockedError("locked"),
			"work.1password.com was not searched, because it was not unlocked.",
		],
		[
			new Error("no network"),
			"work.1password.com was not searched: no network.",
		],
	])("still finds the others' logins after %s", async (error, warning) => {
		const { op } = fakeOp([WORK, MY], (account) => {
			if (account === "WORK1") throw error;
			return [item("a")];
		});
		expect(await searchLoginItems(op)).toMatchObject({
			items: [{ id: "a" }],
			searched: ["my.1password.com"],
			warnings: [warning],
		});
	});

	it("fails when no account could be searched", async () => {
		const { op } = fakeOp([WORK, MY], () => {
			throw new OpLockedError("locked");
		});
		await expect(searchLoginItems(op)).rejects.toThrow("locked");
	});
});
