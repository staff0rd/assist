// @vitest-environment jsdom
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	defaultHotkeys,
	type HotkeyBindings,
} from "../../../../../../../shared/hotkeys/defaultHotkeys";
import { apiFetch } from "../../../apiFetch";
import { reportCaughtError } from "../../../clientFailures/reportCaughtError";
import { hotkeyBindingsStore } from "../../hotkeyBindingsStore";
import { useLoadHotkeyBindings } from "./useLoadHotkeyBindings";

vi.mock("../../../apiFetch", () => ({ apiFetch: vi.fn() }));
vi.mock("../../../clientFailures/reportCaughtError", () => ({
	reportCaughtError: vi.fn(),
}));

const configured = {
	...defaultHotkeys,
	focusSidebar: ["Ctrl+Alt+A"],
} satisfies HotkeyBindings;

const fetchMock = vi.mocked(apiFetch);

function succeed() {
	return { ok: true, json: async () => configured } as Response;
}

function render(reconnecting = false) {
	return renderHook(({ reconnecting }) => useLoadHotkeyBindings(reconnecting), {
		initialProps: { reconnecting },
	});
}

beforeEach(() => hotkeyBindingsStore.set(defaultHotkeys));
afterEach(() => vi.clearAllMocks());

describe("useLoadHotkeyBindings", () => {
	it("loads the configured bindings on mount without retrying", async () => {
		fetchMock.mockResolvedValue(succeed());
		const { rerender } = render();
		await waitFor(() => expect(hotkeyBindingsStore.get()).toBe(configured));

		rerender({ reconnecting: true });
		rerender({ reconnecting: false });

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock).toHaveBeenCalledWith("/api/hotkeys", { capture: false });
	});

	it("retries after reconnect without recording the first network error", async () => {
		fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
		fetchMock.mockResolvedValue(succeed());
		const { rerender } = render();
		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

		rerender({ reconnecting: true });
		rerender({ reconnecting: false });

		await waitFor(() => expect(hotkeyBindingsStore.get()).toBe(configured));
		expect(fetchMock).toHaveBeenLastCalledWith("/api/hotkeys", {
			capture: true,
		});
		expect(reportCaughtError).not.toHaveBeenCalled();

		rerender({ reconnecting: true });
		rerender({ reconnecting: false });
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it("retries when the socket reconnects while the first request is in flight", async () => {
		let fail: (error: Error) => void = () => {};
		fetchMock.mockImplementationOnce(
			() => new Promise((_, reject) => (fail = reject)),
		);
		fetchMock.mockResolvedValue(succeed());
		const { rerender } = render();

		rerender({ reconnecting: true });
		rerender({ reconnecting: false });
		fail(new TypeError("Failed to fetch"));

		await waitFor(() => expect(hotkeyBindingsStore.get()).toBe(configured));
		expect(fetchMock).toHaveBeenCalledTimes(2);
		expect(reportCaughtError).not.toHaveBeenCalled();
	});

	it("records a failure that persists after reconnect", async () => {
		const error = new TypeError("Failed to fetch");
		fetchMock.mockRejectedValue(error);
		const { rerender } = render(true);
		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
		expect(reportCaughtError).not.toHaveBeenCalled();

		rerender({ reconnecting: false });

		await waitFor(() =>
			expect(reportCaughtError).toHaveBeenCalledWith(error, "hotkey bindings"),
		);
		expect(fetchMock).toHaveBeenLastCalledWith("/api/hotkeys", {
			capture: true,
		});
		expect(hotkeyBindingsStore.get()).toBe(defaultHotkeys);
	});
});
