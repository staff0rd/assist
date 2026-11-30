import { describe, expect, it } from "vitest";
import { refineEventPrompt } from "./refineEventPrompt";

const story = { repo: "acme/widgets", number: 14 };

describe("refineEventPrompt", () => {
	it("asks for a refine-reply on a Needs work note", () => {
		const text = refineEventPrompt({
			kind: "verdict",
			...story,
			criterion: 2,
			text: "Shows an error",
			verdict: "work",
			note: "Which error?",
		});
		expect(text).toContain(
			'[Refine pane] Marked Needs work: acme/widgets#14 criterion 2 "Shows an error".\nNote: Which error?',
		);
		expect(text).toContain(
			"assist github issue refine-reply acme/widgets#14 2 --revise",
		);
	});

	it("needs no reply for Good", () => {
		expect(
			refineEventPrompt({
				kind: "verdict",
				...story,
				criterion: 1,
				text: "Saves",
				verdict: "ok",
			}),
		).toBe(
			'[Refine pane] Marked Good: acme/widgets#14 criterion 1 "Saves". No reply needed.',
		);
	});

	it("lists in-place edits", () => {
		expect(
			refineEventPrompt({
				kind: "edit",
				...story,
				changes: ['title: "A" → "B"'],
			}),
		).toContain('Edited acme/widgets#14 in place:\n- title: "A" → "B"');
	});
});

describe("refineEventPrompt structure events", () => {
	it("reports a criterion moved to a new story", () => {
		expect(
			refineEventPrompt({
				kind: "move",
				...story,
				criterion: 3,
				text: "Exports CSV",
				to: { repo: "acme/widgets", number: 0, title: "Export" },
			}),
		).toBe(
			'[Refine pane] Moved criterion 3 "Exports CSV" from acme/widgets#14 to new story "Export". Take this as both stories\' current criteria. No reply needed.',
		);
	});

	it("says a story marked to close is still open", () => {
		expect(
			refineEventPrompt({ kind: "story", ...story, action: "to-close" }),
		).toContain("stays open until Close is pressed");
	});

	it("lists a reorder and whether it was saved", () => {
		const text = refineEventPrompt({
			kind: "order",
			stories: [
				{ repo: "acme/widgets", number: 15 },
				{ repo: "acme/widgets", number: 14 },
			],
			saved: true,
		});
		expect(text).toContain(
			"Saved this story order to the epic's sub-issues on GitHub:\n1. acme/widgets#15\n2. acme/widgets#14",
		);
	});

	it("asks for a reply in the session on a new story's Needs work", () => {
		const text = refineEventPrompt({
			kind: "verdict",
			repo: "acme/widgets",
			number: 0,
			title: "Export",
			criterion: 1,
			text: "Exports",
			verdict: "work",
		});
		expect(text).toContain('new story "Export" criterion 1');
		expect(text).not.toContain("assist github issue refine-reply");
	});
});
