// @vitest-environment jsdom
import MenuList from "@mui/material/MenuList";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ExtensionUpdateStatus } from "../../../../../../shared/ExtensionUpdateStatus";
import type { NodeUpdateStatus } from "../../../../../../shared/NodeUpdateStatus";
import { NodeUpdatesContext } from "../../useNodeUpdatesContext";
import { FirefoxExtensionMenuItem } from "./FirefoxExtensionMenuItem";

function renderWith(extension: ExtensionUpdateStatus, onClose = () => {}) {
	const status = { extension } as NodeUpdateStatus;
	return render(
		<NodeUpdatesContext.Provider
			value={{
				entries: [{ name: "here", local: true, status }],
				loading: false,
				refresh: () => {},
			}}
		>
			<MenuList>
				<FirefoxExtensionMenuItem onClose={onClose} />
			</MenuList>
		</NodeUpdatesContext.Provider>,
	);
}

const link = "/extension/assist-extension.xpi?v=0.986.0.2";

function expectDisabled() {
	const item = screen.getByRole("menuitem");
	expect(item.getAttribute("aria-disabled")).toBe("true");
	expect(item.getAttribute("href")).toBeNull();
}

describe("FirefoxExtensionMenuItem", () => {
	afterEach(cleanup);

	it("links to the served local build when it is newer, and closes on click", () => {
		const onClose = vi.fn();
		renderWith(
			{
				connected: "0.985.0.1",
				latest: "0.986.0.2",
				installLink: link,
				behind: true,
			},
			onClose,
		);
		const item = screen.getByRole("menuitem");
		expect(item.getAttribute("href")).toBe(link);
		expect(
			screen.getByText(
				"v0.985.0.1 installed · v0.986.0.2 built · click to install",
			),
		).toBeTruthy();
		fireEvent.click(item);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it("is disabled when the installed extension is up to date", () => {
		renderWith({
			connected: "0.986.0.2",
			latest: "0.986.0.2",
			installLink: link,
			behind: false,
		});
		expectDisabled();
		expect(screen.getByText("v0.986.0.2 installed · up to date")).toBeTruthy();
	});

	it("links to the local build when no extension is connected", () => {
		renderWith({ latest: "0.986.0.2", installLink: link, behind: false });
		expect(
			screen.getByText("not connected · v0.986.0.2 built · click to install"),
		).toBeTruthy();
		expect(screen.getByRole("menuitem").getAttribute("href")).toBe(link);
	});

	it("is disabled when no local build exists", () => {
		renderWith({ connected: "0.985.0.1", behind: false });
		expectDisabled();
		expect(
			screen.getByText("no local build (run assist extension)"),
		).toBeTruthy();
	});
});
