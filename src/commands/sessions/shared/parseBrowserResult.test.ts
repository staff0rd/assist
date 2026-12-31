import { describe, expect, it } from "vitest";
import { formatDeferredResult } from "../daemon/formatDeferredResult";
import { noOtherPreviewsOpen, openPreviewsNote } from "./openPreviewsNote";
import { parseBrowserResult } from "./parseBrowserResult";
import type { PrPreview } from "./SessionInfoBase";

describe("parseBrowserResult", () => {
	it.each([
		["browser read", 0, "tab: https://x.com/\n\nbanner [ref_1]"],
		["browser run", 1, "TypeError: x is null"],
		["browser click", 75, ""],
	])("reads back a delivered `assist %s`", (command, exitCode, output) => {
		expect(
			parseBrowserResult(formatDeferredResult(command, { exitCode, output })),
		).toEqual({ command: `assist ${command}`, exitCode, output });
	});

	it.each([
		noOtherPreviewsOpen,
		openPreviewsNote([
			{ requestId: "r1", title: "Plan", body: "", prNumber: null, kind: "ask" },
		] as PrPreview[]),
	])("leaves out the previews listed after the output: %s", (note) => {
		const text = `${formatDeferredResult("browser read", { exitCode: 0, output: "banner" })}\n\n${note}`;
		expect(parseBrowserResult(text)).toMatchObject({ output: "banner" });
	});

	it("reads a result whose trailing blank lines were trimmed", () => {
		expect(
			parseBrowserResult("`assist browser click` finished with exit code 0:"),
		).toMatchObject({ output: "" });
	});

	it.each([
		formatDeferredResult("ask", { exitCode: 0, output: "Approved" }),
		"why did `assist browser read` finished with exit code 0:\n\nappear?",
	])("ignores any other message", (text) => {
		expect(parseBrowserResult(text)).toBeUndefined();
	});
});
