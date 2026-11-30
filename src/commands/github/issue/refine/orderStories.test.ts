import { describe, expect, it } from "vitest";
import { orderStories } from "./orderStories";

const s = (number: number, repo = "acme/widgets") => ({ number, repo });

describe("orderStories", () => {
	it("follows the epic's sub-issue order and keeps stories outside it last in payload order", () => {
		const ordered = orderStories(
			[s(9), s(15), s(13), s(7), s(14, "Acme/Widgets")],
			["acme/widgets#13", "acme/widgets#14", "acme/widgets#15"],
		);
		expect(ordered.map((story) => story.number)).toEqual([13, 14, 15, 9, 7]);
	});
});
