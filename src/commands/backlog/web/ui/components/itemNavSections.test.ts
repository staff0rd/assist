import { describe, expect, it } from "vitest";
import { makeBacklogItem } from "../../../../../test/mothers/makeBacklogItem";
import { itemNavSections } from "./itemNavSections";

describe("itemNavSections", () => {
	it("returns no rows for an empty item", () => {
		expect(itemNavSections(makeBacklogItem())).toEqual([]);
	});

	it("omits rows for sections the item does not have", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				description: "d",
				acceptanceCriteria: ["a"],
				gitRefs: [],
				comments: [],
			}),
		);

		expect(sections.map((s) => s.label)).toEqual([
			"Description",
			"Acceptance Criteria",
		]);
	});

	it("adds a prediction row after Acceptance Criteria", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				acceptanceCriteria: ["a"],
				comments: [
					{ text: "Refactor only", timestamp: "now", type: "no-prediction" },
				],
			}),
		);

		expect(sections.map((s) => s.label)).toEqual([
			"Acceptance Criteria",
			"No prediction",
			"Comments",
		]);
	});

	it("renders a nested numbered row per phase, status-tinted, named only in the title", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				plan: [
					{ name: "First", tasks: [] },
					{ name: "Second", tasks: [] },
					{ name: "Third", tasks: [] },
				],
				currentPhase: 2,
			}),
		);

		expect(sections).toEqual([
			{ id: "item-section-plan", label: "Phases" },
			{
				id: "item-phase-0",
				label: "1",
				title: "First",
				status: "done",
				nested: true,
			},
			{
				id: "item-phase-1",
				label: "2",
				title: "Second",
				status: "current",
				nested: true,
			},
			{
				id: "item-phase-2",
				label: "3",
				title: "Third",
				status: "upcoming",
				nested: true,
			},
		]);
	});

	it("appends a Review phase row only when review sessions exist", () => {
		const plan = [{ name: "First", tasks: [] }];
		const withoutReview = itemNavSections(makeBacklogItem({ plan }));
		const withReview = itemNavSections(
			makeBacklogItem({
				plan,
				phaseSessions: [
					{
						phaseIdx: 1,
						claudeSessionId: "s",
						hostname: "h",
						osUser: "u",
					},
				],
			}),
		);

		expect(withoutReview.map((s) => s.title ?? s.label)).toEqual([
			"Phases",
			"First",
		]);
		expect(withReview.map((s) => s.title ?? s.label)).toEqual([
			"Phases",
			"First",
			"Review",
		]);
	});

	it("does not append a Review row when the plan already ends with one", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				plan: [
					{ name: "First", tasks: [] },
					{ name: "Review", tasks: [] },
				],
				phaseSessions: [
					{
						phaseIdx: 2,
						claudeSessionId: "s",
						hostname: "h",
						osUser: "u",
					},
				],
			}),
		);

		expect(sections.map((s) => s.title ?? s.label)).toEqual([
			"Phases",
			"First",
			"Review",
		]);
	});

	it("places phase rows between Description and Activity", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				description: "d",
				plan: [{ name: "First", tasks: [] }],
				gitRefs: [{ kind: "branch", ref: "b" }],
				comments: [{ text: "c", timestamp: "now", type: "comment" }],
			}),
		);

		expect(sections.map((s) => s.label)).toEqual([
			"Description",
			"Phases",
			"1",
			"Activity",
			"Comments",
		]);
	});

	it("captions phases whose dependencies differ from the previous phase", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				plan: [
					{ name: "First", tasks: [] },
					{ name: "Second", tasks: [], dependsOn: [1] },
					{ name: "Third", tasks: [], dependsOn: [1] },
					{ name: "Fourth", tasks: [], dependsOn: [] },
				],
			}),
		);

		expect(sections.slice(1).map((s) => s.caption)).toEqual([
			undefined,
			undefined,
			"after 1",
			"no dependencies",
		]);
	});

	it("shows several current phases with Running and Queued captions", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				plan: [
					{ name: "First", tasks: [] },
					{ name: "Second", tasks: [], dependsOn: [1] },
					{ name: "Third", tasks: [], dependsOn: [1] },
					{ name: "Fourth", tasks: [], dependsOn: [1] },
					{ name: "Fifth", tasks: [] },
				],
				currentPhase: 2,
				runningPhases: [2, 3],
			}),
		).filter((s) => s.nested);

		expect(sections.map((s) => [s.status, s.caption])).toEqual([
			["done", undefined],
			["current", "Running"],
			["current", "Running · after 1"],
			["upcoming", "Queued · after 1"],
			["upcoming", undefined],
		]);
	});

	it("never appends a Review row for a Refresh docs item", () => {
		const sections = itemNavSections(
			makeBacklogItem({
				plan: [{ name: "Refresh docs", tasks: [] }],
				links: [{ type: "docs-refresh", targetId: 7 }],
				phaseSessions: [
					{ phaseIdx: 1, claudeSessionId: "s", hostname: "h", osUser: "u" },
				],
			}),
		);

		expect(sections.map((s) => s.title ?? s.label)).toEqual([
			"Phases",
			"Refresh docs",
		]);
	});
});
