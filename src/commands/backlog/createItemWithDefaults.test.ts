import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "../../shared/db/createTestDb";
import type { Db } from "../../shared/db/Db";
import { createItemWithDefaults } from "./createItemWithDefaults";
import { loadItem } from "./loadItem";

let orm: Db;
let close: () => Promise<void>;

vi.mock("../../shared/db/getDb", () => ({
	getDb: () => Promise.resolve(orm),
}));

vi.mock("./shared", () => ({
	getOrigin: () => "test",
}));

beforeEach(async () => {
	({ orm, close } = await createTestDb());
});

afterEach(async () => {
	await close();
});

async function create(
	phases: { name: string; tasks: string[] }[],
	manualChecks?: string[],
) {
	const id = await createItemWithDefaults({
		type: "story",
		name: "Story",
		acceptanceCriteria: ["works"],
		phases,
		manualChecks,
	});
	const item = await loadItem(orm, id);
	if (!item) throw new Error("missing item");
	return item;
}

describe("createItemWithDefaults", () => {
	it("stores the item's manual checks on the item", async () => {
		const item = await create(
			[
				{ name: "A", tasks: ["a"] },
				{ name: "B", tasks: ["b"] },
			],
			["a1", "b1", "b2"],
		);

		expect(item.plan?.map((p) => p.name)).toEqual(["A", "B"]);
		expect(item.manualChecks).toEqual(["a1", "b1", "b2"]);
	});

	it("stores no manual checks when none are given", async () => {
		const item = await create([
			{ name: "A", tasks: ["a"] },
			{ name: "B", tasks: ["b"] },
		]);

		expect(item.plan?.map((p) => p.name)).toEqual(["A", "B"]);
		expect(item.manualChecks).toBeUndefined();
	});
});
