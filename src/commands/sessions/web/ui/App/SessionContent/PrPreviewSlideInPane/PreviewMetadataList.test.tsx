// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PreviewMetadataList } from "./PreviewMetadataList";

afterEach(cleanup);

describe("PreviewMetadataList", () => {
	it("links an item with a url in a new tab", () => {
		render(
			<PreviewMetadataList
				items={[
					{
						label: "Parent",
						value: "acme/widgets#26",
						url: "https://github.com/acme/widgets/issues/26",
					},
				]}
			/>,
		);

		const link = screen.getByRole("link", { name: "acme/widgets#26" });
		expect(link.getAttribute("href")).toBe(
			"https://github.com/acme/widgets/issues/26",
		);
		expect(link.getAttribute("target")).toBe("_blank");
		expect(link.getAttribute("rel")).toBe("noopener noreferrer");
	});

	it("renders an item without a url as plain text", () => {
		render(
			<PreviewMetadataList
				items={[{ label: "Repository", value: "acme/widgets" }]}
			/>,
		);

		expect(screen.getByText("acme/widgets")).toBeTruthy();
		expect(screen.queryByRole("link")).toBeNull();
	});

	it("shows entries sharing a label, each behind a focusable icon named by it", async () => {
		const errorSpy = vi.spyOn(console, "error");
		render(
			<PreviewMetadataList
				items={[
					{
						label: "Add blocked by",
						value: "#41 Configure features",
						url: "https://github.com/acme/widgets/issues/41",
						icon: "blocked",
					},
					{
						label: "Add blocked by",
						value: "acme/platform#7 Region settings",
						url: "https://github.com/acme/platform/issues/7",
						icon: "blocked",
					},
				]}
			/>,
		);

		const icons = screen.getAllByRole("img", { name: "Add blocked by" });
		expect(icons.map((icon) => icon.tabIndex)).toEqual([0, 0]);
		expect(screen.queryByText(/Add blocked by/)).toBeNull();
		expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(
			["#41 Configure features", "acme/platform#7 Region settings"],
		);
		expect(errorSpy).not.toHaveBeenCalled();

		fireEvent.mouseOver(icons[0]);
		expect((await screen.findByRole("tooltip")).textContent).toBe(
			"Add blocked by",
		);
	});

	it("strikes through only the link being removed", () => {
		const entry = { url: "https://github.com/x", icon: "blocked" } as const;
		render(
			<PreviewMetadataList
				items={[
					{ ...entry, label: "Add blocked by", value: "#41 Configure" },
					{
						...entry,
						label: "Remove blocked by",
						value: "#14 Sign-up form",
						struck: true,
					},
				]}
			/>,
		);

		expect(screen.getByRole("img", { name: "Remove blocked by" })).toBeTruthy();
		const decoration = (name: string) =>
			getComputedStyle(screen.getByRole("link", { name })).textDecoration;
		expect(decoration("#14 Sign-up form")).toContain("line-through");
		expect(decoration("#41 Configure")).not.toContain("line-through");
	});
});
