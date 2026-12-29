import { expect, it } from "vitest";
import { unreadableStore } from "./unreadableStore";
import { ReadLockedError } from "./withReadLock";

const describeCause = (error: unknown) => {
	const { shortfall, collection } = unreadableStore(3, error);
	return [shortfall?.reason, collection.nextAction];
};

it("says when another read holds the store", () => {
	expect(describeCause(new ReadLockedError())).toEqual([
		"another reddit-images read is still running",
		"Retry later.",
	]);
});

it("says when SQLite was built for another Node version, without its path", () => {
	const error = Object.assign(new Error("/home/private/better_sqlite3.node"), {
		code: "ERR_DLOPEN_FAILED",
	});
	expect(describeCause(error)).toEqual([
		"assist's SQLite module could not be loaded (ERR_DLOPEN_FAILED)",
		"Reinstall assist's dependencies with the Node version that runs it.",
	]);
});

it("keeps only the code of any other error", () => {
	const error = Object.assign(new Error("/home/private/index.json"), {
		code: "EACCES",
	});
	expect(describeCause(error)[0]).toBe(
		"could not use the local Reddit image store (EACCES)",
	);
	expect(describeCause(new Error("could not read /home/private"))[0]).toBe(
		"could not use the local Reddit image store",
	);
});
