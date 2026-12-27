import { describe, expect, it, vi } from "vitest";
import { rect } from "../fakeDesktop";
import { planTiles } from "../planTiles";
import { visibleBrowsers } from "../visibleBrowsers";
import { macWindows } from "./macWindows";
import { MissingAccessibilityError } from "./MissingAccessibilityError";

const MARKER = "assist-12345678 ";
const FULL = rect(0, 33, 1512, 859);

const laptop = {
	frame: rect(0, 0, 1512, 982),
	visibleFrame: rect(0, 90, 1512, 859),
};
const taller = {
	frame: rect(1512, -98, 1920, 1080),
	visibleFrame: rect(1512, -98, 1920, 1055),
};

const details = (overrides: object = {}) => ({
	title: "Some page",
	standard: true,
	minimized: false,
	fullScreen: false,
	...overrides,
});

const macWindow = (id: number, overrides: object = {}) => ({
	id,
	pid: id * 10,
	bundleId: "org.mozilla.firefox",
	onScreen: true,
	bounds: FULL,
	details: details(),
	...overrides,
});

const assist = macWindow(1, {
	bundleId: "",
	command: "/bin/project-switch webview http://localhost:3100/ --title assist",
});
const opened = macWindow(3, {
	bundleId: "org.mozilla.firefoxdeveloperedition",
	details: details({ title: `${MARKER}New Tab` }),
});

const read = (windowsFrontToBack: object[], screens = [laptop]) =>
	macWindows(async () =>
		JSON.stringify({ trusted: true, screens, windowsFrontToBack }),
	).readDesktop(MARKER);

describe("reading the macOS desktop", () => {
	it("measures each monitor's free area from the top left of the first", async () => {
		const { monitors } = await read([], [laptop, taller]);
		expect(monitors).toEqual([
			{ primary: true, workArea: FULL },
			{ primary: false, workArea: rect(1512, 25, 1920, 1055) },
		]);
	});

	it("puts a window on the monitor that shows most of it", async () => {
		const { windowsFrontToBack } = await read(
			[
				macWindow(1, { bounds: rect(1400, 100, 800, 600) }),
				macWindow(2, { bounds: rect(1000, 100, 800, 600) }),
			],
			[laptop, taller],
		);
		expect(windowsFrontToBack.map((w) => w.monitorIndex)).toEqual([1, 0]);
	});

	it("tells the assist window from project-switch's others", async () => {
		const { windowsFrontToBack } = await read([
			macWindow(8, { bundleId: "", command: "/bin/project-switch list --gui" }),
			{ ...assist, id: 9, onScreen: false, details: undefined },
			assist,
		]);
		const found = windowsFrontToBack.filter((window) => window.assist);
		expect(found.map(({ hwnd }) => hwnd)).toEqual(["1"]);
	});

	it("finds assist in another Space among its process's unseen windows, and leaves it alone", async () => {
		const unseen = { ...assist, onScreen: false, details: undefined };
		const { windowsFrontToBack } = await read([
			{ ...unseen, id: 9, bounds: rect(0, 0, 1512, 33) },
			unseen,
		]);
		const [found, ...others] = windowsFrontToBack.filter((w) => w.assist);
		expect(found).toMatchObject({ hwnd: "1", outOfReach: true });
		expect(others).toEqual([]);
	});

	it("finds an opened window whose page has no title yet, where Firefox trims the marker", async () => {
		const run = vi.fn(async (_: string) =>
			JSON.stringify({
				trusted: true,
				screens: [laptop],
				windowsFrontToBack: [
					macWindow(3, { details: details({ title: MARKER.trim() }) }),
				],
			}),
		);
		const { openedHwnd } = await macWindows(run).readDesktop(MARKER);
		expect(openedHwnd).toBe("3");
		expect(run.mock.calls[0][0]).toContain(
			`const openedMarker = "${MARKER.trim()}"`,
		);
	});

	it("tiles nothing when the window opened in full screen", async () => {
		const fullScreen = details({ title: `${MARKER}x`, fullScreen: true });
		await expect(
			read([macWindow(3, { details: fullScreen }), assist]),
		).rejects.toThrow("opened in full screen");
	});

	it("gives an opened window the monitor without assist, leaving assist where it is", async () => {
		const desktop = await read([opened, assist], [laptop, taller]);
		expect(planTiles(desktop, []).moves).toEqual([
			{ hwnd: "3", to: rect(1512, 25, 1920, 1055) },
		]);
	});

	it.each([
		["another app", { bundleId: "com.apple.Notes" }],
		["a browser's dialog", { details: details({ standard: false }) }],
		[
			"the extension's prompt",
			{ details: details({ title: "Extension: (assist) - Allow" }) },
		],
		["a minimised browser", { details: details({ minimized: true }) }],
		["a full screen browser", { details: details({ fullScreen: true }) }],
		["a browser in another Space", { onScreen: false, details: undefined }],
	])("gives no tile to %s", async (_name, overrides) => {
		expect(visibleBrowsers(await read([macWindow(4, overrides)]))).toEqual([]);
	});

	it("leads to assist and the opened window sharing the monitor", async () => {
		const desktop = await read([opened, assist]);
		expect(desktop.openedHwnd).toBe("3");
		expect(planTiles(desktop, []).moves).toEqual([
			{ hwnd: "1", to: rect(0, 33, 756, 859), temporary: true },
			{ hwnd: "3", to: rect(756, 33, 756, 859) },
		]);
	});

	it.each([
		{
			program: {
				name: "project-switch-hotkey",
				path: "/opt/bin/project-switch-hotkey",
			},
			add: "/opt/bin/project-switch-hotkey",
		},
		{
			program: {
				name: "iTerm2",
				path: "/Applications/iTerm.app/Contents/MacOS/iTerm2",
			},
			add: "/Applications/iTerm.app",
		},
	])(
		"names $program.name and the settings pane when the permission is missing",
		async ({ program, add }) => {
			const { readDesktop } = macWindows(async () =>
				JSON.stringify({ trusted: false, program }),
			);
			const reading = readDesktop(MARKER);
			await expect(reading).rejects.toBeInstanceOf(MissingAccessibilityError);
			await expect(reading).rejects.toThrow(
				`Allow ${program.name} at x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility (if it isn't listed, add ${add} with`,
			);
		},
	);
});

describe("placing macOS windows", () => {
	const to = rect(756, 33, 756, 859);
	const placed = [{ hwnd: "3", visibleFrame: to, ok: true }];
	const setup = () => {
		const run = vi.fn(async (_: string) => JSON.stringify(placed));
		const letFirefoxRaise = vi.fn(async () => undefined);
		const noteTemporary = vi.fn();
		return {
			run,
			letFirefoxRaise,
			noteTemporary,
			...macWindows(run, letFirefoxRaise, noteTemporary),
		};
	};

	it("moves windows, puts restored ones back, then lets Firefox raise the opened one", async () => {
		const { run, letFirefoxRaise, placeWindows } = setup();
		const outer = rect(10, 40, 900, 700);
		await expect(
			placeWindows({
				moves: [{ hwnd: "3", to }],
				restores: [
					{ hwnd: "1", outer, unmaximizedOuter: outer, maximized: false },
				],
				raise: "3",
			}),
		).resolves.toEqual(placed);
		expect(run.mock.calls[0][0]).toContain(
			JSON.stringify([
				{ hwnd: "3", to },
				{ hwnd: "1", to: outer },
			]),
		);
		expect(run.mock.invocationCallOrder[0]).toBeLessThan(
			letFirefoxRaise.mock.invocationCallOrder[0],
		);
	});

	it("only raises when nothing has to move", async () => {
		const { run, letFirefoxRaise, placeWindows } = setup();
		await placeWindows({ moves: [], restores: [], raise: "3" });
		expect(run).not.toHaveBeenCalled();
		expect(letFirefoxRaise).toHaveBeenCalledOnce();
	});

	it("leaves keyboard focus out of it when windows only go back", async () => {
		const { letFirefoxRaise, placeWindows } = setup();
		await placeWindows({ moves: [{ hwnd: "3", to }], restores: [] });
		expect(letFirefoxRaise).not.toHaveBeenCalled();
	});

	it("closes the ended session's window before Firefox raises the opened one", async () => {
		const { run, letFirefoxRaise, placeWindows } = setup();
		await placeWindows({ moves: [], restores: [], raise: "3", close: "7" });
		expect(run.mock.calls[0][0]).toContain('const closing = "7"');
		expect(run.mock.invocationCallOrder[0]).toBeLessThan(
			letFirefoxRaise.mock.invocationCallOrder[0],
		);
	});

	it("notes a temporary place before it moves anything", async () => {
		const { run, noteTemporary, placeWindows } = setup();
		await placeWindows({ moves: [{ hwnd: "3", to }], restores: [] });
		expect(noteTemporary.mock.invocationCallOrder[0]).toBeLessThan(
			run.mock.invocationCallOrder[0],
		);
	});
});
