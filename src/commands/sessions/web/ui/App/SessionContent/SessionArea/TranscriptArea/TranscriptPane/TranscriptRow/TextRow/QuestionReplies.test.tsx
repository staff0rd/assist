// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { TranscriptMessage } from "../../../../../../../types";
import { createDesignTheme } from "../../../../../../../designSystem/createDesignTheme";
import { TranscriptRow } from "../../TranscriptRow";

afterEach(cleanup);

function renderRow(message: TranscriptMessage, term = "") {
	return render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<TranscriptRow message={message} term={term} />
		</ThemeProvider>,
	).container;
}

const cells = (container: HTMLElement) =>
	Array.from(container.querySelectorAll("dt, dd"), (el) => [
		el.tagName,
		el.textContent?.trim(),
	]);

const several: TranscriptMessage = {
	role: "user",
	text: "Red\n\nLarge",
	replies: [
		{ questions: ["Which colour?"], answer: "Red" },
		{ questions: ["Which size?"], answer: "Large" },
	],
};

describe("question replies in a User row", () => {
	it("shows each question directly above its own answer", () => {
		expect(cells(renderRow(several))).toEqual([
			["DT", "Which colour?"],
			["DD", "Red"],
			["DT", "Which size?"],
			["DD", "Large"],
		]);
	});

	it("shows every question above a single decline", () => {
		const container = renderRow({
			role: "user",
			text: "Declined to answer",
			replies: [{ questions: ["A?", "B?"], answer: "Declined to answer" }],
		});
		expect(cells(container)).toEqual([
			["DT", "A?"],
			["DT", "B?"],
			["DD", "Declined to answer"],
		]);
	});

	it("highlights the search term in the question and the answer", () => {
		const marks = renderRow(several, "r").querySelectorAll("mark");
		expect(Array.from(marks, (m) => m.closest("dt, dd")?.tagName)).toEqual([
			"DT",
			"DD",
			"DD",
		]);
	});

	it("shows a reply with no recorded question as plain text", () => {
		const container = renderRow({ role: "user", text: "Red" });
		expect(container.querySelector("dl")).toBeNull();
		expect(container.textContent).toContain("Red");
	});
});
