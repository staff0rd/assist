import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "../../shared/db/createTestDb";
import type { Db } from "../../shared/db/Db";
import { items } from "../../shared/db/schema";
import { countOpenItemsByOrigin } from "./countOpenItemsByOrigin";

let orm: Db;
let close: () => Promise<void>;

describe("countOpenItemsByOrigin", () => {
	beforeEach(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await close();
	});

	it("returns an empty map when there are no items", async () => {
		expect(await countOpenItemsByOrigin(orm)).toEqual(new Map());
	});

	it("counts todo and in-progress items per origin, skipping completed and origin-less items", async () => {
		await orm.insert(items).values([
			{ id: 1, origin: "a", name: "One", status: "todo" },
			{ id: 2, origin: "a", name: "Two", status: "in-progress" },
			{ id: 3, origin: "a", name: "Three", status: "done" },
			{ id: 4, origin: "b", name: "Four", status: "todo" },
			{ id: 5, origin: "b", name: "Five", status: "wontdo" },
			{ id: 6, origin: "c", name: "Six", status: "done" },
			{ id: 7, origin: "", name: "Seven", status: "todo" },
		]);

		expect(await countOpenItemsByOrigin(orm)).toEqual(
			new Map([
				["a", 2],
				["b", 1],
			]),
		);
	});
});
