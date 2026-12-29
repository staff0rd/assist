import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import Database from "better-sqlite3";
import { imagesDir } from "./imagesDir";

const WAIT_MS = 10 * 60_000;
const POLL_MS = 250;

export class ReadLockedError extends Error {
	constructor() {
		super("another reddit-images read is still running");
		this.name = "ReadLockedError";
	}
}

function tryLock(db: ReturnType<typeof Database>): boolean {
	try {
		db.exec("BEGIN EXCLUSIVE");
		return true;
	} catch (error) {
		if ((error as { code?: string }).code === "SQLITE_BUSY") return false;
		throw error;
	}
}

/** Runs one read at a time on this computer, so that two cannot exceed the daily cap together. */
export async function withReadLock<T>(
	run: () => Promise<T>,
	waitMs = WAIT_MS,
): Promise<T> {
	mkdirSync(imagesDir(), { recursive: true });
	// why: SQLite's file lock works on every platform and ends with its process, so a crash cannot leave it held
	const db = new Database(join(imagesDir(), "lock.db"), { timeout: 0 });
	try {
		const deadline = Date.now() + waitMs;
		while (!tryLock(db)) {
			if (Date.now() >= deadline) throw new ReadLockedError();
			await sleep(POLL_MS);
		}
		return await run();
	} finally {
		db.close();
	}
}
