import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { inAnyAccount } from "./inAnyAccount";
import { OpLockedError } from "./OpLockedError";

const MY = { url: "my.1password.com", user_uuid: "MY1" };
const WORK = { url: "work.1password.com", user_uuid: "WORK1" };
const missing = new Error(
	`the 1Password CLI (op) failed: "Shop" isn't an item. Specify the item with its UUID, name, or domain.`,
);
const ambiguous = new Error(`More than one item matches "Shop".`);

/** Looks for "Shop", where `results` is what each account gives, `default` being the CLI's own. */
function look(results: Record<string, string | Error>, accounts = [MY, WORK]) {
	const op = vi.fn(async () => JSON.stringify(accounts));
	const read = vi.fn(async (account = "default") => {
		const result = results[account];
		if (typeof result === "string") return result;
		throw result;
	});
	return { op, read, result: inAnyAccount(op, "Shop", read) };
}

describe("inAnyAccount", () => {
	beforeEach(() => vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", ""));
	afterEach(() => vi.unstubAllEnvs());

	it("keeps to the default account when the item is there", async () => {
		const { op, read, result } = look({ default: "mine", WORK1: "work's" });
		expect(await result).toEqual({ found: "mine" });
		expect(read).toHaveBeenCalledOnce();
		expect(op).not.toHaveBeenCalled();
	});

	it.each([
		["lacks it", missing],
		["is locked", new OpLockedError("locked")],
	])(
		"finds an item in the second account when the default %s",
		async (_case, error) => {
			const { result } = look({ default: error, MY1: error, WORK1: "work's" });
			expect(await result).toEqual({
				found: "work's",
				account: { id: "WORK1", name: "work.1password.com" },
			});
		},
	);

	it("names every account searched when none has it", async () => {
		const { result } = look({
			default: missing,
			MY1: missing,
			WORK1: missing,
		});
		await expect(result).rejects.toThrow(
			/^no 1Password item "Shop" in my\.1password\.com or work\.1password\.com$/,
		);
	});

	it("says which account was not searched", async () => {
		const { result } = look({
			default: missing,
			MY1: missing,
			WORK1: new OpLockedError("locked"),
		});
		await expect(result).rejects.toThrow(
			/^no 1Password item "Shop" in my\.1password\.com; work\.1password\.com was not searched, because it was not unlocked$/,
		);
	});

	it("does not take another account's item when the name is ambiguous", async () => {
		const { result } = look({ default: ambiguous, WORK1: "work's" });
		await expect(result).rejects.toBe(ambiguous);
	});

	it("gives the CLI's own error with one account", async () => {
		const { read, result } = look({ default: missing }, [MY]);
		await expect(result).rejects.toBe(missing);
		expect(read).toHaveBeenCalledOnce();
	});

	it("looks in no other account with a service account token", async () => {
		vi.stubEnv("OP_SERVICE_ACCOUNT_TOKEN", "ops_x");
		const { op, result } = look({ default: missing, WORK1: "work's" });
		await expect(result).rejects.toBe(missing);
		expect(op).not.toHaveBeenCalled();
	});
});
