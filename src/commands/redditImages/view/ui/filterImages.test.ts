import { expect, it } from "vitest";
import { filterImages, type ImageFilter } from "./filterImages";

const image = (
	file: string,
	postTitle: string,
	width: number,
	height: number,
	unread = false,
) => ({ file, postTitle, width, height, unread, postUrl: "" });

const images = [
	image("a", "Brown Wool coat", 799, 2000),
	image("b", "Brown Wool coat", 800, 1200, true),
	image("c", "Press tour", 1920, 1080),
	image("d", "Press tour", 1500, 1079, true),
];

it.each<[string, Partial<ImageFilter>, string[]]>([
	["everything by default", {}, ["a", "b", "c", "d"]],
	["titles in any case", { title: " wool " }, ["a", "b"]],
	["a short side of 800", { minShortSide: 800 }, ["b", "c", "d"]],
	["a short side of 1080", { minShortSide: 1080 }, ["c"]],
	["images not yet read", { unreadOnly: true }, ["b", "d"]],
	[
		"all filters together",
		{ title: "press", minShortSide: 800, unreadOnly: true },
		["d"],
	],
	["nothing when none match", { title: "hat" }, []],
])("shows %s", (_name, change, files) => {
	const filter = { title: "", minShortSide: 0, unreadOnly: false, ...change };
	expect(filterImages(images, filter).map(({ file }) => file)).toEqual(files);
});
