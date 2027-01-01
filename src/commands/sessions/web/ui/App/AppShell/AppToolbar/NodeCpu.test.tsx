// @vitest-environment jsdom
import type { PaletteMode } from "@mui/material";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "../../../../../../../test/renderWithTheme";
import type { LinkState } from "../../../../../daemon/links/LinkStatus";
import {
	clearClientFailures,
	getClientFailures,
} from "../../../clientFailures/recordClientFailure";
import { createDesignTheme } from "../../../designSystem/createDesignTheme";
import type { NodeSelection } from "../../../useNodeSelection";
import { NodeSelectionContext } from "../../../useNodeSelectionContext";
import { MachinePicker } from "./MachinePicker";
import { NodeCpu } from "./NodeCpu";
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
	clearClientFailures();
});

function selection(
	selected: string,
	state?: LinkState,
	others: Record<string, LinkState> = {},
): NodeSelection {
	const studio: Record<string, LinkState> = state ? { studio: state } : {};
	const links = Object.entries({ ...studio, ...others }).map(
		([name, linkState]) => ({ name, url: `ws://${name}`, state: linkState }),
	);
	const names = ["laptop", ...links.map(({ name }) => name)];
	return {
		nodes: { local: "laptop", links },
		names,
		visible: names.length > 1,
		selected,
		select: () => {},
	};
}

function toolbar(value: NodeSelection) {
	return (
		<NodeSelectionContext.Provider value={value}>
			<NodeCpuProvider>
				<MachinePicker />
				<NodeCpu />
			</NodeCpuProvider>
		</NodeSelectionContext.Provider>
	);
}

function advance(ms: number) {
	return act(() => vi.advanceTimersByTimeAsync(ms));
}

async function renderCpu(value: NodeSelection, mode?: PaletteMode) {
	const view = renderWithTheme(toolbar(value), { mode });
	await advance(0);
	return view;
}

function respondWith(
	percent: number | null,
	cores = 16,
	history: number[] = [],
): void {
	fetchMock.mockImplementation(async () =>
		Response.json({ percent, cores, history }),
	);
}

function respondPerNode(readings: Record<string, object>): void {
	fetchMock.mockImplementation(async (url) => {
		const node = new URL(url, "http://x").searchParams.get("node") ?? "laptop";
		return Response.json(readings[node]);
	});
}

const polledUrls = () => fetchMock.mock.calls.map(([url]) => url).sort();

const shown = () => screen.queryByTestId("node-cpu")?.textContent;

async function tooltip(): Promise<string | null> {
	fireEvent.mouseOver(screen.getByTestId("node-cpu"));
	await advance(1000);
	return screen.getByRole("tooltip").textContent;
}

describe("NodeCpu", () => {
	it("shows the linked node's CPU right of the picker and keeps it updated", async () => {
		respondWith(23);
		await renderCpu(selection("studio", "connected"));

		expect(fetchMock).toHaveBeenCalledWith(
			"/api/cpu?node=studio",
			expect.anything(),
		);
		expect(shown()).toBe("CPU23%");
		const picker = screen.getByRole("button", { name: "Node" });
		const order = picker.compareDocumentPosition(
			screen.getByTestId("node-cpu"),
		);
		expect(order).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

		respondWith(100);
		await advance(5000);
		expect(shown()).toBe("CPU100%");
	});

	it("names the machine, percentage and core count in the tooltip", async () => {
		respondWith(23);
		await renderCpu(selection("studio", "connected"));
		expect(await tooltip()).toBe("studio: 23% of 16 cores in use");
	});

	it("shows this machine's CPU without a picker when it is the only node", async () => {
		respondWith(7, 1);
		await renderCpu(selection("laptop"));

		expect(screen.queryByRole("button", { name: "Node" })).toBeNull();
		expect(fetchMock).toHaveBeenCalledWith("/api/cpu", expect.anything());
		expect(shown()).toBe("CPU7%");
		expect(await tooltip()).toBe("This machine: 7% of 1 core in use");
	});

	it("shows a dash until the first reading exists", async () => {
		respondWith(null);
		await renderCpu(selection("laptop"));
		expect(shown()).toBe("CPU–");
		expect(await tooltip()).toBe("Measuring CPU usage…");
	});

	it("draws the history on the first response, newest at the right edge", async () => {
		respondWith(100, 16, [0, 50, 100]);
		await renderCpu(selection("laptop"));
		const line = screen.getByTestId("node-cpu-history");
		expect(line.getAttribute("aria-hidden")).toBe("true");
		expect(line.querySelector("polyline")?.getAttribute("points")).toBe(
			"36,15.25 40,8 44,0.75",
		);
	});

	it("still shows the percentage from a node that sends no history", async () => {
		fetchMock.mockImplementation(async () =>
			Response.json({ percent: 23, cores: 16 }),
		);
		await renderCpu(selection("studio", "connected"));
		expect(shown()).toBe("CPU23%");
	});

	describe.each(["dark", "light"] as const)("in the %s theme", (mode) => {
		const { reading, level } = createDesignTheme(mode).tokens.color.onAppBar;

		function rgb(color: string): string {
			const probe = document.createElement("span");
			probe.style.color = color;
			return probe.style.color;
		}

		it.each([
			[null, reading],
			[74, reading],
			[75, level.warn],
			[89, level.warn],
			[90, level.over],
			[100, level.over],
		])("colours a reading of %s as %s", async (percent, color) => {
			respondWith(percent);
			await renderCpu(selection("laptop"), mode);
			const shownColor = getComputedStyle(screen.getByTestId("node-cpu")).color;
			expect(shownColor).toBe(rgb(color));
		});
	});

	it("shows the newly selected node's reading and history at once", async () => {
		respondPerNode({
			laptop: { percent: 5, cores: 8, history: [0, 50, 100] },
			studio: { percent: 23, cores: 16, history: [10] },
		});
		const { rerender } = await renderCpu(selection("studio", "connected"));
		expect(shown()).toBe("CPU23%");

		rerender(toolbar(selection("laptop", "connected")));
		expect(shown()).toBe("CPU5%");
		const line = screen.getByTestId("node-cpu-history");
		expect(line.querySelector("polyline")?.getAttribute("points")).toBe(
			"36,15.25 40,8 44,0.75",
		);
	});

	it("never shows the previous node's reading before the new node answers", async () => {
		fetchMock.mockImplementation((url) =>
			url.includes("node=studio")
				? Promise.resolve(Response.json({ percent: 23, cores: 16 }))
				: new Promise(() => {}),
		);
		const { rerender } = await renderCpu(selection("studio", "connected"));
		expect(shown()).toBe("CPU23%");

		rerender(toolbar(selection("laptop", "connected")));
		expect(shown()).toBe("CPU–");
	});

	it("keeps another node's late response off the selected node", async () => {
		let answerStudio: (res: Response) => void = () => {};
		fetchMock.mockImplementation((url) =>
			url.includes("node=studio")
				? new Promise((resolve) => {
						answerStudio = resolve;
					})
				: Promise.resolve(Response.json({ percent: 5, cores: 8 })),
		);
		await renderCpu(selection("laptop", "connected"));
		await act(async () =>
			answerStudio(Response.json({ percent: 99, cores: 16 })),
		);
		expect(shown()).toBe("CPU5%");
	});

	it("polls every connected node about every 5 seconds whichever is selected", async () => {
		respondWith(23);
		await renderCpu(
			selection("laptop", "connected", { attic: "disconnected" }),
		);
		expect(polledUrls()).toEqual(["/api/cpu", "/api/cpu?node=studio"]);

		fetchMock.mockClear();
		await advance(5000);
		expect(polledUrls()).toEqual(["/api/cpu", "/api/cpu?node=studio"]);
	});

	it("keeps updating other nodes while one node hangs or fails", async () => {
		let laptop = 5;
		fetchMock.mockImplementation((url) => {
			if (url.includes("node=studio")) return new Promise(() => {});
			if (url.includes("node=attic"))
				return Promise.resolve(Response.json({}, { status: 502 }));
			return Promise.resolve(Response.json({ percent: laptop, cores: 8 }));
		});
		const { rerender } = await renderCpu(
			selection("laptop", "connected", { attic: "connected" }),
		);
		expect(shown()).toBe("CPU5%");

		laptop = 40;
		await advance(5000);
		expect(shown()).toBe("CPU40%");

		rerender(toolbar(selection("attic", "connected", { attic: "connected" })));
		expect(shown()).toBeUndefined();
	});

	it.each([404, 502, 504])(
		"hides the reading on a %i without reporting a failure, and recovers",
		async (status) => {
			respondWith(23);
			await renderCpu(selection("studio", "connected"));

			fetchMock.mockImplementation(async () =>
				Response.json({ error: "no" }, { status }),
			);
			await advance(5000);
			expect(shown()).toBeUndefined();
			expect(getClientFailures()).toEqual([]);

			respondWith(30);
			await advance(5000);
			expect(shown()).toBe("CPU30%");
		},
	);

	it("hides the reading when the server cannot be reached", async () => {
		fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
		await renderCpu(selection("laptop"));
		expect(shown()).toBeUndefined();
	});

	it("hides the reading as soon as the node's link drops", async () => {
		respondWith(23);
		const { rerender } = await renderCpu(selection("studio", "connected"));
		rerender(toolbar(selection("studio", "disconnected")));
		expect(shown()).toBeUndefined();
	});
});
