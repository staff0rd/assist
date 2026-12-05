import { describe, expect, it } from "vitest";
import type { ProposedItem } from "./proposedItemSchema";
import { renderProposedItem } from "./renderProposedItem";

const item: ProposedItem = {
	type: "bug",
	name: "Thing breaks",
	description: "It breaks.",
	acceptanceCriteria: ["It works"],
	phases: [],
	manualChecks: [],
};

describe("renderProposedItem", () => {
	it("opens with the repo the item is saved under", () => {
		const body = renderProposedItem(item, "github.com/acme/widgets");

		expect(body.split("\n\n")[0]).toBe("**Repo:** acme/widgets");
		expect(body).toContain("**Type:** bug");
	});
});
