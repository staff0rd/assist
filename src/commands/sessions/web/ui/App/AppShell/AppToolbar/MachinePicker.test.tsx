// @vitest-environment jsdom
import type { PaletteMode } from "@mui/material";
import {
	act,
	cleanup,
	fireEvent,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "../../../../../../../test/renderWithTheme";
import type { LinkState } from "../../../../../daemon/links/LinkStatus";
import { createDesignTheme } from "../../../designSystem/createDesignTheme";
import { NodeSelectionContext } from "../../../useNodeSelectionContext";
import { MachinePicker } from "./MachinePicker";
import { NodeCpuProvider } from "./NodeCpuProvider";

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

beforeEach(() => {
	vi.useFakeTimers();
	vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.unstubAllGlobals();
	fetchMock.mockReset();
});

const links: Record<string, LinkState> = {
	studio: "connected",
	attic: "disconnected",
	old: "connected",
};

/** `percents` by node; a missing node answers 404 as a peer without CPU support does. */
function respond(percents: Record<string, number>): void {
	fetchMock.mockImplementation(async (url) => {
		const node = new URL(url, "http://x").searchParams.get("node") ?? "laptop";
		const percent = percents[node];
		return percent === undefined
			? Response.json({ error: "not found" }, { status: 404 })
			: Response.json({ percent, cores: 8, history: [10, percent] });
	});
}

async function openMenu(mode?: PaletteMode) {
	const names = ["laptop", ...Object.keys(links)];
	renderWithTheme(
		<NodeSelectionContext.Provider
			value={{
				nodes: {
					local: "laptop",
					links: Object.entries(links).map(([name, state]) => ({
						name,
						url: `ws://${name}`,
						state,
					})),
				},
				names,
				visible: true,
				selected: "laptop",
				select: () => {},
			}}
		>
			<NodeCpuProvider>
				<MachinePicker />
			</NodeCpuProvider>
		</NodeSelectionContext.Provider>,
		{ mode },
	);
	await act(() => vi.advanceTimersByTimeAsync(0));
	fireEvent.click(screen.getByRole("button", { name: "Node" }));
}

function rowCpu(name: string): HTMLElement {
	const row = screen
		.getAllByRole("menuitem")
		.find((item) => item.textContent?.startsWith(name));
	if (!row) throw new Error(`no row for ${name}`);
	return within(row).getByTestId("node-row-cpu");
}

describe("MachinePicker CPU column", () => {
	it("shows each connected node's line and percentage, updating while open", async () => {
		respond({ laptop: 12, studio: 80, attic: 50 });
		await openMenu();

		expect(rowCpu("laptop").textContent).toBe("12%");
		expect(rowCpu("laptop").querySelector("polyline")).not.toBeNull();
		expect(rowCpu("studio").textContent).toBe("80%");

		respond({ laptop: 30, studio: 95 });
		await act(() => vi.advanceTimersByTimeAsync(5000));
		expect(rowCpu("laptop").textContent).toBe("30%");
		expect(rowCpu("studio").textContent).toBe("95%");
	});

	it("leaves the column empty for a disconnected node and one without CPU support", async () => {
		respond({ laptop: 12, studio: 80, attic: 50 });
		await openMenu();
		expect(rowCpu("attic").childElementCount).toBe(0);
		expect(rowCpu("old").childElementCount).toBe(0);
		expect(fetchMock).not.toHaveBeenCalledWith(
			"/api/cpu?node=attic",
			expect.anything(),
		);
	});

	describe.each(["dark", "light"] as const)("in the %s theme", (mode) => {
		const { reading, level } = createDesignTheme(mode).tokens.color.onMenu;

		function rgb(color: string): string {
			const probe = document.createElement("span");
			probe.style.color = color;
			return probe.style.color;
		}

		it.each([
			[74, reading],
			[75, level.warn],
			[89, level.warn],
			[90, level.over],
		])("colours a reading of %s as %s", async (percent, color) => {
			respond({ laptop: percent });
			await openMenu(mode);
			expect(getComputedStyle(rowCpu("laptop")).color).toBe(rgb(color));
		});
	});
});
