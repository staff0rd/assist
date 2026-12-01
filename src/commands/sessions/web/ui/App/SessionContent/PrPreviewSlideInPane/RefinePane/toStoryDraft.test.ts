// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { composeStoryBody } from "../../../../../../../github/issue/refine/composeStoryBody";
import type { RefinePreviewStory } from "../../../../../../../github/issue/refine/RefinePreview";
import { criterionTexts } from "./criterionTexts";
import { refineDraftKey } from "./refineDraftKey";
import { toRefineStory } from "./toRefineStory";
import { toStoryDraft } from "./toStoryDraft";

const body = [
	"## Acceptance criteria",
	"",
	"1. Parent one",
	"   1. Child a",
	"   2. Child b",
	"      1. Grandchild",
	"2. Parent two",
	"   1. Child c",
	"3. Given a plain criterion,",
	"   Then it stays one row.",
	"",
	"## Notes",
	"",
].join("\n");

const criteria = [
	"Parent one\n1. Child a\n2. Child b\n   1. Grandchild",
	"Parent two\n1. Child c",
	"Given a plain criterion,\nThen it stays one row.",
];

function payload(): RefinePreviewStory {
	return {
		number: 7,
		repo: "acme/widgets",
		title: "Nested",
		criteria,
		flags: [
			{
				criterion: 2,
				reason: "Vague",
				fixes: [{ label: "Split", criteria: ["Parent two A"] }],
			},
		],
		matchesGitHub: true,
		openedBody: body,
	};
}

afterEach(() => localStorage.clear());

describe("toStoryDraft with nested criteria", () => {
	it("opens each nested item as its own row at its depth", () => {
		expect(toStoryDraft(payload()).criteria).toEqual([
			{ text: "Parent one", depth: 0 },
			{ text: "Child a", depth: 1 },
			{ text: "Child b", depth: 1 },
			{ text: "Grandchild", depth: 2 },
			{ text: "Parent two", depth: 0 },
			{ text: "Child c", depth: 1 },
			{ text: criteria[2], depth: 0 },
		]);
	});

	it("numbers criteria and keys flags by top-level rows", () => {
		const draft = toStoryDraft(payload());
		expect(criterionTexts(draft)).toEqual([
			"Parent one",
			"Parent two",
			criteria[2],
		]);
		expect(Object.keys(draft.flags)).toEqual(["Parent two"]);
	});

	it("folds the rows back into the payload strings", () => {
		expect(toRefineStory(toStoryDraft(payload())).criteria).toEqual(criteria);
	});

	it("pushes an unedited nested story back byte-for-byte", () => {
		const story = toRefineStory(toStoryDraft(payload()));
		expect(composeStoryBody(body, story)).toBe(body);
	});

	it("pushes indented, outdented and added rows with the pane's nesting", () => {
		const draft = toStoryDraft(payload());
		const rows = [...draft.criteria];
		rows[2] = { text: "Child b", depth: 2 };
		rows[3] = { text: "Grandchild", depth: 1 };
		rows.splice(6, 0, { text: "Child d", depth: 1 });
		const story = toRefineStory({ ...draft, criteria: rows });
		expect(composeStoryBody(body, story)).toBe(
			body
				.replace(
					"   2. Child b\n      1. Grandchild",
					"      1. Child b\n   2. Grandchild",
				)
				.replace("Child c", "Child c\n   2. Child d"),
		);
	});
});

describe("toStoryDraft with a draft saved before nesting", () => {
	function saveFlatDraft() {
		const story = payload();
		localStorage.setItem(
			refineDraftKey(story),
			JSON.stringify({
				title: story.title,
				narrative: { asA: "", iWant: "", soThat: "" },
				criteria: [
					{ text: criteria[0], depth: 0 },
					{ text: "Parent two\n1. Child c edited", depth: 0 },
					{ text: criteria[2], depth: 0 },
				],
				verdicts: { [criteria[0]]: "ok", [criteria[2]]: "work" },
				threads: {
					"Parent two\n1. Child c edited": [
						{ from: "you", kind: "note", text: "Split it" },
					],
				},
				flags: { "Parent two\n1. Child c edited": { reason: "Vague" } },
				fixes: [
					{
						label: "Split",
						original: "Old\n1. Gone",
						texts: ["Parent two\n1. Child c edited"],
						at: 1,
					},
				],
				appliedUpdates: [],
				removal: null,
			}),
		);
		return story;
	}

	it("re-nests flattened rows like a fresh payload, keeping edits", () => {
		const draft = toStoryDraft(saveFlatDraft());
		expect(draft.criteria).toEqual([
			{ text: "Parent one", depth: 0 },
			{ text: "Child a", depth: 1 },
			{ text: "Child b", depth: 1 },
			{ text: "Grandchild", depth: 2 },
			{ text: "Parent two", depth: 0 },
			{ text: "Child c edited", depth: 1 },
			{ text: criteria[2], depth: 0 },
		]);
	});

	it("keeps verdicts, threads and flags on their top-level criteria", () => {
		const draft = toStoryDraft(saveFlatDraft());
		const texts = criterionTexts(draft);
		expect(draft.verdicts).toEqual({ [texts[0]]: "ok", [texts[2]]: "work" });
		expect(Object.keys(draft.threads)).toEqual([texts[1]]);
		expect(draft.flags).toEqual({ [texts[1]]: { reason: "Vague" } });
		expect(draft.fixes[0].texts).toEqual([texts[1]]);
	});

	it("loads a draft saved by the current pane unchanged", () => {
		const story = payload();
		const saved = { ...toStoryDraft(story), verdicts: { "Parent one": "ok" } };
		localStorage.setItem(refineDraftKey(story), JSON.stringify(saved));
		const draft = toStoryDraft(story);
		expect(draft.criteria).toEqual(saved.criteria);
		expect(draft.verdicts).toEqual(saved.verdicts);
		expect(draft.flags).toEqual(saved.flags);
	});
});
