import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { extractPostImages } from "./extractPostImages";

const html = readFileSync(join(__dirname, "fixtures", "feed.html.txt"), "utf8");

describe("extractPostImages", () => {
	it("takes each large original once, only from r/whatthefrockk posts", () => {
		const ashley = {
			postUrl:
				"https://www.reddit.com/r/whatthefrockk/comments/1yuepfq/ashley_park/",
			postTitle: 'Ashley Park > "Emily in Paris"',
		};
		expect(extractPostImages(html, 1080)).toEqual({
			posts: 2,
			images: [
				{ sourceUrl: "https://i.redd.it/kbarmn1nsz9i1.jpeg", ...ashley },
				{ sourceUrl: "https://i.redd.it/mcsuo2vksz9i1.png", ...ashley },
				{
					sourceUrl: "https://i.redd.it/singleimage01.jpeg",
					postUrl:
						"https://www.reddit.com/r/whatthefrockk/comments/1ysr991/karl/",
					postTitle: "Karl Lagerfeld",
				},
			],
		});
	});

	it("takes an image the page states to be exactly the minimum, and none smaller", () => {
		const sourcesAt = (minSize: number) =>
			extractPostImages(html, minSize).images.map(({ sourceUrl }) => sourceUrl);
		const small = "https://i.redd.it/smallimage001.jpeg";
		expect(sourcesAt(704)).toContain(small);
		expect(sourcesAt(705)).not.toContain(small);
	});
});
