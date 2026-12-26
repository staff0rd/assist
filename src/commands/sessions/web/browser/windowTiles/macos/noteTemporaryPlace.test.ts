import { describe, expect, it, vi } from "vitest";
import { rect } from "../fakeDesktop";
import { noteTemporaryPlace } from "./noteTemporaryPlace";

const left = rect(0, 33, 756, 859);
const back = (hwnd: string) => ({
	hwnd,
	outer: left,
	unmaximizedOuter: left,
	maximized: false,
});

const fakeFile = (place: object = {}) => ({
	load: () => place,
	save: vi.fn(),
});

describe("noteTemporaryPlace", () => {
	it("notes where assist is about to be for a while", () => {
		const file = fakeFile();
		noteTemporaryPlace(
			{
				moves: [
					{ hwnd: "1", to: left, temporary: true },
					{ hwnd: "3", to: rect(756, 33, 756, 859) },
				],
				restores: [],
			},
			file,
		);
		expect(file.save).toHaveBeenCalledWith({ windowNumber: 1, ...left });
	});

	it("clears the note when assist goes back", () => {
		const file = fakeFile({ windowNumber: 1, ...left });
		noteTemporaryPlace({ moves: [], restores: [back("1")] }, file);
		expect(file.save).toHaveBeenCalledWith({});
	});

	it("keeps the note while only other windows are placed", () => {
		const file = fakeFile({ windowNumber: 1, ...left });
		noteTemporaryPlace(
			{ moves: [{ hwnd: "3", to: left }], restores: [back("2")] },
			file,
		);
		expect(file.save).not.toHaveBeenCalled();
	});
});
