// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { typeIntoElement } from "./typeIntoElement";

let field: HTMLElement;
let model: string;
let log: string[];

const execCommand = vi.fn<(...args: unknown[]) => boolean>();

function hold(text: string): void {
	model = text;
	field.innerHTML = `<p>${text}</p>`;
}

const selectedText = () => document.getSelection()?.toString();

function takeBeforeInput(): void {
	field.addEventListener("beforeinput", (event) => {
		event.preventDefault();
		if (selectedText() === model) hold(event.data ?? "");
		log.push(event.inputType);
	});
}

function takeCommands(): void {
	execCommand.mockImplementation((command, _ui, text) => {
		if (selectedText() === model) hold(command === "delete" ? "" : `${text}`);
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
		hold("old");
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
				hold(event.data ?? "");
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
			takeCommands();
			field.focus();
			vi.spyOn(document, "hasFocus").mockReturnValue(active);
			const seen: string[] = [];
			field.addEventListener("focusin", () => seen.push("focusin"));
			await typeIntoElement(field, "new");
			expect(seen).toEqual(announced);
		},
	);

	describe("when the field does not take the text", () => {
		const keys: string[] = [];

		const typing = () => typeIntoElement(field, "new", true);

		beforeEach(() => {
			keys.length = 0;
			field.addEventListener("keydown", ({ key }) => {
				if (key === "Enter") keys.push(key);
			});
		});

		it("fails without pressing Enter when the editor ignores the text", async () => {
			await expect(typing()).rejects.toThrow(/did not take the text/);
			expect(keys).toEqual([]);
		});

		it("fails when the editor claims the text but keeps its own", async () => {
			field.addEventListener("beforeinput", (event) => event.preventDefault());
			await expect(typing()).rejects.toThrow(/did not take the text/);
			expect(keys).toEqual([]);
		});

		it("fails when the editor puts its own text back", async () => {
			execCommand.mockImplementation((_command, _ui, text) => {
				field.innerHTML = `<p>${text}</p>`;
				setTimeout(() => hold(model));
				return true;
			});
			await expect(typing()).rejects.toThrow(/did not take the text/);
			expect(keys).toEqual([]);
		});

		it("fails for a Slate editor that left beforeinput alone, though the page would show the text", async () => {
			field.dataset.slateEditor = "true";
			execCommand.mockImplementation((_command, _ui, text) => {
				field.innerHTML = `<p>${text}</p>`;
				return true;
			});
			await expect(typing()).rejects.toThrow(/did not take the text/);
			expect(field.textContent).toBe("old");
			expect(keys).toEqual([]);
		});

		it("presses Enter when the editor takes the text", async () => {
			takeBeforeInput();
			await typing();
			expect(keys).toEqual(["Enter"]);
		});
	});
});
