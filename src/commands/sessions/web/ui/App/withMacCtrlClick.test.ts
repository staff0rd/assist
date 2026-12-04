import type { MouseEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { withMacCtrlClick } from "./withMacCtrlClick";

let mac = true;
vi.mock("./isMacPlatform", () => ({ isMacPlatform: () => mac }));

function contextMenu(init: { ctrlKey: boolean; button: number }) {
	return { ...init, preventDefault: vi.fn() } as unknown as MouseEvent<Element>;
}

beforeEach(() => {
	mac = true;
});

describe("withMacCtrlClick", () => {
	it("forwards a mac Ctrl+click context menu to onClick", () => {
		const onClick = vi.fn();
		const e = contextMenu({ ctrlKey: true, button: 0 });

		withMacCtrlClick(onClick).onContextMenu(e);

		expect(e.preventDefault).toHaveBeenCalled();
		expect(onClick).toHaveBeenCalledWith(e);
	});

	it("leaves a plain right-click alone", () => {
		const onClick = vi.fn();
		const e = contextMenu({ ctrlKey: false, button: 2 });

		withMacCtrlClick(onClick).onContextMenu(e);

		expect(e.preventDefault).not.toHaveBeenCalled();
		expect(onClick).not.toHaveBeenCalled();
	});

	it("leaves a Ctrl+right-click alone", () => {
		const onClick = vi.fn();
		const e = contextMenu({ ctrlKey: true, button: 2 });

		withMacCtrlClick(onClick).onContextMenu(e);

		expect(onClick).not.toHaveBeenCalled();
	});

	it("leaves Ctrl+click context menus alone off mac", () => {
		mac = false;
		const onClick = vi.fn();
		const e = contextMenu({ ctrlKey: true, button: 0 });

		withMacCtrlClick(onClick).onContextMenu(e);

		expect(e.preventDefault).not.toHaveBeenCalled();
		expect(onClick).not.toHaveBeenCalled();
	});

	it("passes onClick through", () => {
		const onClick = vi.fn();

		expect(withMacCtrlClick(onClick).onClick).toBe(onClick);
	});
});
