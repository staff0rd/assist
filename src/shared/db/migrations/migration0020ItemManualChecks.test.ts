import type { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "../createTestDb";
import type { Db } from "../Db";
import { items } from "../schema";
import { migration0020ItemManualChecks } from "./migration0020ItemManualChecks";

type Seed = { name: string; checks?: string[] };

describe("migration0020ItemManualChecks", () => {
	let orm: Db;
	let close: () => Promise<void>;

	beforeEach(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await close();
	});

	const client = () => (orm as unknown as { $client: PGlite }).$client;
	const migrate = () => client().exec(migration0020ItemManualChecks.sql);

	const seedItem = async (id: number, phases: Seed[]) => {
		await orm
			.insert(items)
			.values({ id, origin: "test", name: "Item", status: "todo" });
		// why: seed in reverse so the backfill must order by idx, not insertion.
		for (const [idx, p] of [...phases.entries()].reverse()) {
			await client().query(
				"INSERT INTO plan_phases (item_id, idx, name, manual_checks) VALUES ($1, $2, $3, $4)",
				[id, idx, p.name, p.checks ? JSON.stringify(p.checks) : null],
			);
		}
	};

	const itemChecks = async (id: number) => {
		const [row] = await orm
			.select({ manualChecks: items.manualChecks })
			.from(items)
			.where(eq(items.id, id));
		return row.manualChecks ? JSON.parse(row.manualChecks) : null;
	};

	const phaseChecks = async () =>
		(
			await client().query<{ manual_checks: string | null }>(
				"SELECT manual_checks FROM plan_phases WHERE manual_checks IS NOT NULL",
			)
		).rows;

	it("moves every phase's checks onto the item in phase order and clears the phases", async () => {
		await seedItem(1, [
			{ name: "One", checks: ["a", "b"] },
			{ name: "Two" },
			{ name: "Three", checks: ["c"] },
			{ name: "Review", checks: ["d"] },
		]);
		await seedItem(2, [{ name: "Only" }]);
		await migrate();

		expect(await itemChecks(1)).toEqual(["a", "b", "c", "d"]);
		expect(await itemChecks(2)).toBeNull();
		expect(await phaseChecks()).toEqual([]);
	});

	it("re-runs as a no-op", async () => {
		await seedItem(1, [{ name: "One", checks: ["a"] }]);
		await migrate();
		await migrate();

		expect(await itemChecks(1)).toEqual(["a"]);
	});
});
