// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setClientTimingEnabled } from "./isClientTimingEnabled";
import { queueClientTimingReport } from "./queueClientTimingReport";
import { useScreenTiming } from "./useScreenTiming";

vi.mock("./queueClientTimingReport", () => ({
	queueClientTimingReport: vi.fn(),
}));

const reportMock = vi.mocked(queueClientTimingReport);

afterEach(() => {
	setClientTimingEnabled(false);
	vi.clearAllMocks();
});

describe("useScreenTiming", () => {
	it("reports once per key when content is first shown", () => {
		setClientTimingEnabled(true);
		const { rerender } = renderHook(
			({ shown, key }) => useScreenTiming("backlog-items", shown, key),
			{ initialProps: { shown: false, key: "a" } },
		);
		expect(reportMock).not.toHaveBeenCalled();
		rerender({ shown: true, key: "a" });
		rerender({ shown: true, key: "a" });
		rerender({ shown: false, key: "b" });
		rerender({ shown: true, key: "b" });
		expect(reportMock.mock.calls.map(([t]) => t)).toEqual([
			expect.objectContaining({
				kind: "screen",
				screen: "backlog-items",
				key: "a",
			}),
			expect.objectContaining({
				kind: "screen",
				screen: "backlog-items",
				key: "b",
			}),
		]);
	});

	it("reports nothing while timing is off", () => {
		renderHook(() => useScreenTiming("backlog-repos", true));
		expect(reportMock).not.toHaveBeenCalled();
	});
});
