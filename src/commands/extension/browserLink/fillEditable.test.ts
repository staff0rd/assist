// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { typeIntoElement } from "./typeIntoElement";

let field: HTMLElement;
let model: string;
let log: string[];

const execCommand = vi.fn<(...args: unknown[]) => boolean>();

const selectedText = () => document.getSelection()?.toString();

function takeBeforeInput(): void {
	field.addEventListener("beforeinput", (event) => {
		event.preventDefault();
		if (selectedText() === model) model = event.data ?? "";
		log.push(event.inputType);
	});
}

function takeCommands(): void {
	execCommand.mockImplementation((command, _ui, text) => {
		if (selectedText() === model) model = command === "delete" ? "" : `${text}`;
		log.push(`${command}`);
		return true;
	});
}

describe("typing into a contenteditable", () => {
	beforeEach(() => {
		document.body.innerHTML =
			'<div contenteditable="true" tabindex="0"><p>old</p></div>';
		field = document.querySelector("div") as HTMLElement;
		model = "old";
		log = [];
		// why: jsdom has no execCommand
		Object.defineProperty(document, "execCommand", {
			configurable: true,
			value: execCommand,
		});
	});
	afterEach(() => {
		execCommand.mockReset();
		vi.restoreAllMocks();
		Reflect.deleteProperty(document, "execCommand");
	});

	it("replaces the text through beforeinput, without the fallback, when the editor takes it", async () => {
		takeBeforeInput();
		await typeIntoElement(field, "new");
		expect(model).toBe("new");
		expect(log).toEqual(["insertText"]);
		expect(execCommand).not.toHaveBeenCalled();
	});

	it("falls back to execCommand when the editor leaves beforeinput alone", async () => {
		takeCommands();
		await typeIntoElement(field, "new");
		expect(model).toBe("new");
		expect(execCommand).toHaveBeenCalledExactlyOnceWith(
			"insertText",
			false,
			"new",
		);
	});

	it("clears the field by deleting, through either route", async () => {
		takeCommands();
		await typeIntoElement(field, "");
		expect(model).toBe("");
		model = "old";
		takeBeforeInput();
		await typeIntoElement(field, "");
		expect(model).toBe("");
		expect(log).toEqual(["delete", "deleteContentBackward"]);
	});

	it("presses Enter only once the editor has finished updating", async () => {
		const sent: string[] = [];
		field.addEventListener("beforeinput", (event) => {
			event.preventDefault();
			setTimeout(() => {
				model = event.data ?? "";
			});
		});
		field.addEventListener("keydown", (event) => {
			if (event.key === "Enter") sent.push(model);
		});
		await typeIntoElement(field, "new", true);
		expect(sent).toEqual(["new"]);
	});

	it.each([
		[false, ["focusin"]],
		[true, []],
	])(
		"announces focus only while the window is inactive (active: %s)",
		async (active, announced) => {
			field.focus();
			vi.spyOn(document, "hasFocus").mockReturnValue(active);
			const seen: string[] = [];
			field.addEventListener("focusin", () => seen.push("focusin"));
			await typeIntoElement(field, "new");
			expect(seen).toEqual(announced);
		},
	);
});
