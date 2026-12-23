// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import type { SessionInfo } from "../../../types";
import { PrPreviewPane } from "./PrPreviewPane";

const issueBody = (...criteria: string[]) =>
	[
		"Intro text.",
		"",
		"## Acceptance criteria",
		"",
		...criteria,
		"",
		"## Notes",
		"",
		"Tail.",
	].join("\n");

const preview: PrPreview = {
	requestId: "i1",
	title: "Edit acme/widgets#42: Export",
	kind: "github-issue-edit",
	prNumber: null,
	previousBody: issueBody(
		"1. Reports have an Export button",
		"1. Files have one row per line",
		"   1. Hidden columns are skipped",
		"1. Files are emailed afterwards",
	).replaceAll("\n", "\r\n"),
	body: issueBody(
		"1. Reports have an Import button",
		"1. Files have one row per line",
		"1. Hidden columns are skipped",
		"1. Brand new behaviour",
	).replace("Tail.", "Changed tail."),
};

const scrolled = vi.fn();

beforeEach(() => {
	Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
		scrolled(this.textContent);
	};
});

afterEach(() => {
	cleanup();
	scrolled.mockReset();
	localStorage.clear();
	document.getSelection()?.removeAllRanges();
});

function open(shown = preview) {
	const onDecision = vi.fn();
	const sendInput = vi.fn();
	render(
		<PrPreviewPane
			preview={shown}
			onDecision={onDecision}
			session={{ id: "s1", name: "one", status: "waiting" } as SessionInfo}
			sendInput={sendInput}
		/>,
	);
	const outline = () => screen.getByLabelText("Acceptance criteria");
	const rows = () =>
		Array.from(
			outline().querySelectorAll<HTMLElement>(
				"[data-criterion-row], [data-criterion-change]",
			),
			(row) => {
				const field = row.querySelector("textarea");
				const text = [
					...row.querySelectorAll(
						"[role=button] > *, del:not([data-change-word])",
					),
				]
					.map((el) => {
						if (el.matches("ins")) return `+${el.textContent}+`;
						if (el.matches("del[data-change-word]"))
							return `-${el.textContent}-`;
						return el.textContent;
					})
					.join("");
				const tag = /Added|Removed|Was [\d.]+/.exec(row.textContent ?? "");
				const mark = row.dataset.criterionChange === undefined ? "" : "* ";
				return `${mark}${field ? field.value : text}${tag ? ` [${tag[0]}]` : ""}`;
			},
		);
	const press = (name: string) =>
		fireEvent.click(screen.getByRole("button", { name }));
	const approvedBody = () => {
		press("Approve");
		return onDecision.mock.calls[0][1].body;
	};
	const current = () =>
		document.querySelector("[data-change-current]")?.textContent;
	return { outline, rows, press, approvedBody, sendInput, current };
}

const field = (number: string) =>
	screen.getByLabelText(`Criterion ${number}`) as HTMLTextAreaElement;

const opening = [
	"* Reports have an -Export-+Import+ button",
	"Files have one row per line",
	"* Hidden columns are skipped [Was 2.1]",
	"* Files are emailed afterwards [Removed]",
	"* Brand new behaviour [Added]",
];

describe("PrPreviewPane criteria diff", () => {
	it("marks each kind of change and counts them with the text", () => {
		const { rows } = open();
		expect(rows()).toEqual(opening);
		expect(screen.getByText("5 changes")).toBeTruthy();
	});

	it("steps through the criteria before the text that follows them", () => {
		const { press, current } = open();
		const visited = [1, 2, 3, 4, 5].map((n) => {
			press("Next change");
			expect(screen.getByText(`Change ${n} of 5`)).toBeTruthy();
			expect(scrolled).toHaveBeenLastCalledWith(current());
			return current();
		});
		expect(visited[0]).toContain("Import");
		expect(visited[2]).toContain("emailed");
		expect(visited[3]).toContain("Added");
		expect(visited[4]).toContain("Changed");
	});

	it("expands a collapsed criterion to show the change inside it", () => {
		const { press, rows, current } = open({
			...preview,
			previousBody: issueBody("1. alpha", "   1. bravo"),
			body: issueBody("1. alpha", "   1. bravo", "   1. charlie"),
		});
		press("Collapse all");
		expect(rows()).toEqual(["alpha"]);
		expect(screen.getByText("1 change")).toBeTruthy();
		press("Next change");
		expect(rows()).toEqual(["alpha", "bravo", "* charlie [Added]"]);
		expect(current()).toContain("Added");
	});

	it("turns a reworded criterion into a field when clicked, and back", () => {
		const { rows, press } = open();
		press("Edit criterion 1: Reports have an Import button");
		expect(document.activeElement).toBe(field("1"));
		fireEvent.change(field("1"), {
			target: { value: "Reports have an Export link" },
		});
		expect(rows()[0]).toBe("* Reports have an Export link");
		act(() => field("1").blur());
		expect(rows()[0]).toBe("* Reports have an Export -button-+link+");
	});

	it("keeps the field until the press that leaves it is released", async () => {
		const { press } = open();
		press("Edit criterion 1: Reports have an Import button");
		const editing = field("1");
		fireEvent.pointerDown(document.body);
		act(() => editing.blur());
		expect(screen.queryByLabelText("Criterion 1")).toBe(editing);
		fireEvent.pointerUp(document.body);
		await vi.waitFor(() =>
			expect(screen.queryByLabelText("Criterion 1")).toBeNull(),
		);
	});

	it("keeps marking a criterion as reworded however far it drifts", () => {
		const { rows, approvedBody } = open();
		act(() => field("2").focus());
		fireEvent.change(field("2"), { target: { value: "Totally else" } });
		expect(field("2").value).toBe("Totally else");
		act(() => field("2").blur());
		expect(rows()[1]).toBe("* -Files have one row per line-+Totally else+");
		expect(screen.getByText("6 changes")).toBeTruthy();
		expect(approvedBody()).toContain("1. Totally else\n");
	});

	it("updates the marks after adding, deleting and moving", () => {
		const { rows, press } = open();
		press("Add criterion after 2");
		expect(rows()).toContain("*  [Added]");
		press("Delete criterion 3");
		expect(rows()).toEqual(opening);
		press("Delete criterion 2");
		expect(rows()).toContain("* Files have one row per line [Removed]");
		expect(screen.getByText("6 changes")).toBeTruthy();
		fireEvent.keyDown(field("3"), { key: "ArrowUp", altKey: true });
		expect(rows()).toContain("* Brand new behaviour [Added]");
	});

	it("restores a removed criterion to its old place, and approves it", () => {
		const { rows, press, approvedBody } = open();
		press("Restore criterion 3");
		expect(rows()[3]).toBe("Files are emailed afterwards");
		expect(screen.getByText("4 changes")).toBeTruthy();
		expect(document.activeElement).toBe(field("4"));
		expect(approvedBody()).toBe(
			preview.body.replace(
				"1. Brand",
				"1. Files are emailed afterwards\n1. Brand",
			),
		);
	});

	it.each(["Changes", "Result"])(
		"approves no removed criteria from %s",
		(view) => {
			const { press, approvedBody } = open();
			press(view);
			expect(approvedBody()).toBe(preview.body);
		},
	);

	it("shows the plain outline on Result, still following edits", () => {
		const { rows, press } = open();
		press("Edit criterion 1: Reports have an Import button");
		act(() => field("1").blur());
		press("Result");
		expect(rows()).toEqual([
			"Reports have an Import button",
			"Files have one row per line",
			"Hidden columns are skipped",
			"Brand new behaviour",
		]);
		expect(document.activeElement?.tagName).not.toBe("TEXTAREA");
		press("Delete criterion 2");
		press("Changes");
		expect(rows()).toContain("* Files have one row per line [Removed]");
	});

	it("quotes the current words selected across marks, without editing", () => {
		const { sendInput, outline } = open();
		const marked = within(outline()).getByRole("button", {
			name: /^Edit criterion 1/,
		});
		document.getSelection()?.selectAllChildren(marked);
		fireEvent.click(marked);
		expect(screen.queryByLabelText("Criterion 1")).toBeNull();
		fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
			target: { value: "why" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));
		expect(sendInput.mock.calls[0][1]).toContain("On acceptance criterion 1:");
		expect(sendInput.mock.calls[0][1]).toContain(
			"Reports have an Import button",
		);
		expect(sendInput.mock.calls[0][1]).not.toContain("Export");
	});

	it("marks only the removed criterion above an unchanged collapsed section", () => {
		const collapsed =
			"\n\n<details>\n<summary><h2>History</h2></summary>\n\n## The problem\n\nSome text.\n\n</details>";
		const { rows, press, approvedBody } = open({
			...preview,
			previousBody: `## Acceptance Criteria\n1. First\n1. Second${collapsed}`,
			body: `## Acceptance Criteria\n1. First${collapsed}`,
		});
		const details = () => document.querySelector("details");

		expect(rows()).toEqual(["First", "* Second [Removed]"]);
		expect(screen.getByText("1 change")).toBeTruthy();
		expect(
			document.querySelector("[data-change], [data-change-word]"),
		).toBeNull();
		expect(
			screen.queryByRole("button", { name: "Convert to outline" }),
		).toBeNull();
		for (const view of ["Changes", "Result"]) {
			press(view);
			expect(details()?.open).toBe(false);
			expect(details()?.querySelector("summary h2")?.textContent).toBe(
				"History",
			);
			expect(details()?.contains(screen.getByText("The problem"))).toBe(true);
			expect(details()?.contains(screen.getByText("Some text."))).toBe(true);
		}
		expect(approvedBody()).toBe(`## Acceptance Criteria\n1. First${collapsed}`);
	});

	it("shows no marks, bar or Restore without old text", () => {
		const { rows } = open({ ...preview, previousBody: undefined });
		expect(rows()[0]).toBe("Reports have an Import button");
		expect(document.querySelector("[data-criterion-change]")).toBeNull();
		expect(screen.queryByRole("button", { name: /^Restore/ })).toBeNull();
		expect(screen.queryByRole("button", { name: "Result" })).toBeNull();
	});
});
