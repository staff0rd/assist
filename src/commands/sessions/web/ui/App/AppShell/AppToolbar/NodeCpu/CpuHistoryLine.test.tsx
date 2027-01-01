// @vitest-environment jsdom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderWithTheme } from "../../../../../../../../test/renderWithTheme";
import { CpuHistoryLine } from "./CpuHistoryLine";

afterEach(cleanup);

function draw(history: number[], samples?: number) {
	renderWithTheme(<CpuHistoryLine history={history} samples={samples} />);
	const line = screen.getByTestId("node-cpu-history");
	const xs = (line.querySelector("polyline")?.getAttribute("points") ?? "")
		.split(" ")
		.map((point) => Number(point.split(",")[0]));
	return { width: line.getAttribute("width"), xs };
}

const full = (count: number) => Array.from({ length: count }, () => 50);

describe("CpuHistoryLine", () => {
	it("spans the same width for a full history whatever the window", () => {
		const minute = draw(full(12), 12);
		cleanup();
		const fiveMinutes = draw(full(60), 60);

		expect(fiveMinutes.width).toBe(minute.width);
		expect(minute.xs[0]).toBeCloseTo(0);
		expect(fiveMinutes.xs[0]).toBeCloseTo(0);
		expect(fiveMinutes.xs.at(-1)).toBe(44);
		expect(fiveMinutes.xs).toHaveLength(60);
	});

	it("fills a longer window from the right at a finer step", () => {
		const { xs } = draw([10, 20, 30], 60);
		expect(xs.at(-1)).toBe(44);
		expect(xs[0]).toBeCloseTo(44 - (2 * 44) / 59);
	});

	it("treats a peer that sends no sample count as holding a minute", () => {
		const { xs } = draw(full(15));
		expect(xs).toEqual([0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44]);
	});
});
