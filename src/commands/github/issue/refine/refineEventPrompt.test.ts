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
