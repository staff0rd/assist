// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ViewerImage } from "../types";
import { Viewer } from "./Viewer";

const postUrl = (id: string) =>
	`https://www.reddit.com/r/whatthefrockk/comments/${id}/`;

function image(file: string, id: string, unread = false): ViewerImage {
	return {
		file,
		width: 800,
		height: 1200,
		postUrl: postUrl(id),
		postTitle: `<b>Post</b> ${id}`,
		unread,
	};
}

function answer(body: unknown, ok = true): void {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => ({ ok, json: async () => body })),
	);
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

it("shows each post once, latest first, with its title as text above its images", async () => {
	answer([
		image("a.jpg", "one"),
		image("b.jpg", "two", true),
		image("c.jpg", "one"),
	]);
	render(<Viewer />);
	const titles = await screen.findAllByRole("heading", { level: 2 });
	expect(titles.map(({ textContent }) => textContent)).toEqual([
		"<b>Post</b> two",
		"<b>Post</b> one",
	]);
	const one = titles[1].closest("section") as HTMLElement;
	expect(
		within(one)
			.getAllByRole("img")
			.map((img) => img.getAttribute("src")),
	).toEqual(["/images/a.jpg", "/images/c.jpg"]);
	for (const link of within(one).getAllByRole("link"))
		expect(link.getAttribute("href")).toBe(postUrl("one"));
	expect(screen.getAllByText("Not read")).toHaveLength(1);
	expect(screen.getByRole("status").textContent).toBe("3 images");
});

it("says how to collect images when none are stored", async () => {
	answer([]);
	render(<Viewer />);
	expect(await screen.findByText("No images stored yet")).toBeTruthy();
	expect(screen.getByText("assist reddit-images read")).toBeTruthy();
});

it("shows why the viewer could not read the list", async () => {
	answer({ error: "could not read /x/index.json: bad" }, false);
	render(<Viewer />);
	expect(await screen.findByText("Could not load the images")).toBeTruthy();
	expect(screen.getByText(/could not read \/x\/index\.json/)).toBeTruthy();
});

it("says to run the command again when the viewer does not answer", async () => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => {
			throw new TypeError("Failed to fetch");
		}),
	);
	render(<Viewer />);
	expect(await screen.findByText("assist reddit-images view")).toBeTruthy();
});
