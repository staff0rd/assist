// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Viewer } from "./Viewer";

const postUrl = (id: string) => `https://www.reddit.com/comments/${id}/`;

const image = (file: string, id: string, unread = true) => ({
	file,
	width: 800,
	height: 1200,
	postUrl: postUrl(id),
	postTitle: `Post ${id}`,
	unread,
});

const enlarged = () =>
	screen.getByRole("dialog").querySelector("img")?.getAttribute("src");
const click = (name: string | RegExp) =>
	fireEvent.click(screen.getByRole("button", { name }));
const press = (key: string, init = {}) =>
	fireEvent.keyDown(document.body, { key, ...init });

// jsdom has no modal dialogs.
function stubDialogs(): void {
	const { prototype } = HTMLDialogElement;
	prototype.showModal = function showModal() {
		this.open = true;
	};
	prototype.close = function close() {
		this.open = false;
		this.dispatchEvent(new Event("close"));
	};
}

beforeEach(async () => {
	stubDialogs();
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => ({
			ok: true,
			json: async () => [
				image("a.jpg", "one"),
				image("b.jpg", "two"),
				image("c.jpg", "one"),
				image("d.jpg", "one", false),
			],
		})),
	);
	render(<Viewer />);
	await screen.findByText("4 of 4 images");
	fireEvent.change(screen.getByLabelText("Read state"), {
		target: { value: "unread" },
	});
	fireEvent.click(screen.getAllByRole("button", { name: /^View image/ })[0]);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

it("steps through the filtered images in page order and wraps around", () => {
	expect(screen.getByRole("status", { hidden: true }).textContent).toBe(
		"3 of 4 images",
	);
	expect(enlarged()).toBe("/images/b.jpg");
	click("Next");
	expect(enlarged()).toBe("/images/a.jpg");
	press("ArrowRight");
	expect(enlarged()).toBe("/images/c.jpg");
	press("ArrowRight");
	expect(enlarged()).toBe("/images/b.jpg");
	click("Previous");
	expect(enlarged()).toBe("/images/c.jpg");
	press("ArrowLeft");
	expect(enlarged()).toBe("/images/a.jpg");
});

it("leaves browser shortcuts that use the arrow keys alone", () => {
	press("ArrowLeft", { altKey: true });
	expect(enlarged()).toBe("/images/b.jpg");
});

it("links to the post of the image shown", () => {
	click("Next");
	const link = screen
		.getByRole("dialog")
		.querySelector("a") as HTMLAnchorElement;
	expect(link.href).toBe(postUrl("one"));
	expect(screen.getByRole("dialog").textContent).toContain("2 of 3");
});

it("switches between fit and full size, and fits the next image", () => {
	const pressed = () =>
		screen
			.getByRole("button", { name: "Full size" })
			.getAttribute("aria-pressed");
	click("Full size");
	expect(pressed()).toBe("true");
	click("Full size");
	expect(pressed()).toBe("false");
	click("Full size");
	press("ArrowRight");
	expect(pressed()).toBe("false");
});

it("closes and ignores the arrow keys afterwards", async () => {
	click("Close");
	await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	press("ArrowRight");
	expect(screen.queryByRole("dialog")).toBeNull();
});

it("says so when no image matches", async () => {
	click("Close");
	fireEvent.change(screen.getByLabelText("Filter by post title"), {
		target: { value: "hat" },
	});
	expect(screen.getByText("No images match")).toBeTruthy();
	expect(screen.getByRole("status", { hidden: true }).textContent).toBe(
		"0 of 4 images",
	);
});
