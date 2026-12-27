import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adoptMarkedWindows } from "./adoptMarkedWindows";
import type { browserApi } from "./browserApi";
import type { BrowserTab } from "./pickTargetTab";
import { ownWindow } from "./ownWindow";
import type { AdoptWindowsMessage, WindowOwner } from "./types";
import { windowMarker } from "./windowMarker";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const message = (windows: number): AdoptWindowsMessage => ({
	type: "adopt-windows",
	id: "1",
	code: "c0de",
	windows,
});
const markFor = (owner: WindowOwner, front: number, code = "c0de") =>
	windowMarker.url("http://localhost:3100", { code, owner, front });
const first = { session: "88-1" };
const second = { session: "88-2" };

describe("adoptMarkedWindows", () => {
	let tabs: BrowserTab[];
	const update = vi.fn(async () => undefined);
	const api = {
		tabs: {
			query: async ({ windowId }: { windowId?: number }) =>
				tabs.filter((t) => windowId === undefined || t.windowId === windowId),
			update,
			remove: async (id: number) => {
				tabs = tabs.filter((tab) => tab.id !== id);
			},
		},
	} as unknown as Api;
	const add = (id: number, windowId: number, url: string, active = false) =>
		tabs.push({ id, windowId, url, active });
	const urlsOf = async (owner: WindowOwner) =>
		(await ownWindow.tabs(api, owner)).map(({ url }) => url);

	beforeEach(() => {
		tabs = [];
		update.mockClear();
		const stored: Record<string, unknown> = {};
		vi.stubGlobal("browser", {
			storage: {
				session: {
					get: async (key: string) => ({ [key]: stored[key] }),
					set: async (items: object) => void Object.assign(stored, items),
				},
			},
		});
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it("gives sessions with the same pages open their own windows back, and shows the tab each had in front", async () => {
		for (const [windowId, owner, front] of [
			[7, first, 1],
			[8, second, 0],
		] as const) {
			add(windowId * 10, windowId, "https://a.example/");
			add(windowId * 10 + 1, windowId, "https://b.example/");
			add(windowId * 10 + 2, windowId, markFor(owner, front), true);
		}
		await adoptMarkedWindows(api, message(2));
		expect((await ownWindow.tabs(api, first)).map(({ id }) => id)).toEqual([
			70, 71,
		]);
		expect((await ownWindow.tabs(api, second)).map(({ id }) => id)).toEqual([
			80, 81,
		]);
		expect(update.mock.calls).toEqual([
			[71, { active: true }],
			[80, { active: true }],
		]);
	});

	it("gives back the window shared by commands outside a session", async () => {
		add(1, 7, "https://a.example/");
		add(2, 7, markFor({}, 0), true);
		await adoptMarkedWindows(api, message(1));
		expect(await urlsOf({})).toEqual(["https://a.example/"]);
	});

	it("waits for windows that Firefox has not reopened yet", async () => {
		vi.useFakeTimers();
		const adopted = adoptMarkedWindows(api, message(1));
		await vi.advanceTimersByTimeAsync(1_000);
		add(1, 7, "https://a.example/");
		add(2, 7, markFor(first, 0), true);
		await vi.advanceTimersByTimeAsync(1_000);
		await expect(adopted).resolves.toMatchObject({ ok: true });
		expect(await urlsOf(first)).toEqual(["https://a.example/"]);
	});

	it("closes marks from another restart without following them", async () => {
		add(1, 7, "https://a.example/");
		add(2, 7, markFor(first, 0, "old"), true);
		await adoptMarkedWindows(api, message(0));
		expect(await urlsOf(first)).toEqual([]);
		expect(tabs.map(({ id }) => id)).toEqual([1]);
	});
});
