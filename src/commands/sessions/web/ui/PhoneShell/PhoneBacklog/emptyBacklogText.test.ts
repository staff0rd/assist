import { describe, expect, it } from "vitest";
import { emptyBacklogText } from "./emptyBacklogText";

describe("emptyBacklogText", () => {
	it("reports no matches when a search is active", () => {
		expect(emptyBacklogText("done", "foo")).toBe("No matching items");
	});

	it("names the empty status when there is no search", () => {
		expect(emptyBacklogText("todo", "")).toBe("No open items");
		expect(emptyBacklogText("done", " ")).toBe("No done items");
		expect(emptyBacklogText("all", "")).toBe("No items");
	});
});
