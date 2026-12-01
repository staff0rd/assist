// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RefinePreview } from "../../../../../../github/issue/refine/RefinePreview";
import type { RefineCriterionUpdate } from "../../../../../shared/RefineCriterionUpdate";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import type { SessionInfo } from "../../../types";
import { RefinePane } from "./RefinePane";

const fetchMock = vi.fn();

beforeEach(() => {
	fetchMock.mockReset();
	fetchMock.mockResolvedValue({
		ok: true,
		status: 200,
		json: async () => ({}),
	});
	vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
});

const refine: RefinePreview = {
	stories: [
		{
			number: 14,
			repo: "acme/widgets",
			title: "Save a search",
			criteria: ["Saves under a name", "Lists and reruns", "Works well"],
			flags: [
				{
					criterion: 2,
					reason: "Two checks in one",
					fixes: [
						{ label: "Split into two", criteria: ["Lists", "Reruns"] },
						{ label: "Keep the rerun", criteria: ["Reruns"] },
					],
				},
				{
					criterion: 3,
					reason: "Not testable",
					fixes: [{ label: "Drop it", criteria: [] }],
				},
			],
			matchesGitHub: false,
			openedBody: "body",
		},
	],
};

const session = { id: "7", name: "refiner", status: "running" } as SessionInfo;

function pane(refineUpdates?: RefineCriterionUpdate[]) {
	const preview: PrPreview = {
		requestId: "r1",
		title: "Refine",
		body: JSON.stringify(refine),
		prNumber: null,
		kind: "github-issue-refine",
		refineUpdates,
	};
	render(
		<RefinePane preview={preview} session={session} onDecision={vi.fn()} />,
	);
}

function events() {
	return fetchMock.mock.calls
		.filter(([url]) => String(url).includes("/event"))
		.map(([, init]) => JSON.parse(init.body).event);
}

function criteria() {
	return within(screen.getByRole("list", { name: "Acceptance criteria" }))
		.getAllByRole("listitem")
		.filter(
			(li) =>
				li.parentElement?.getAttribute("aria-label") !== "Criterion thread",
		);
}

describe("RefinePane suggested fixes", () => {
	it("shows each flag's reason and fixes", () => {
		pane();
		expect(screen.getByText("Flagged: Two checks in one")).toBeTruthy();
		const fixes = screen.getByRole("group", {
			name: "Suggested fixes for criterion 2",
		});
		expect(within(fixes).getByText("Split into two")).toBeTruthy();
		expect(within(fixes).getByText("1. Lists")).toBeTruthy();
		expect(
			within(
				screen.getByRole("group", { name: "Suggested fixes for criterion 3" }),
			).getByText("Remove this criterion"),
		).toBeTruthy();
	});

	it("splits a criterion with Use, tells the agent, and undoes it", async () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Use Split into two" }));

		expect(criteria().map((li) => li.textContent)).toEqual([
			expect.stringContaining("Saves under a name"),
			expect.stringContaining("Lists"),
			expect.stringContaining("Reruns"),
			expect.stringContaining("Works well"),
		]);
		expect(screen.queryByText("Flagged: Two checks in one")).toBeNull();
		await waitFor(() => expect(events()).toHaveLength(1));
		expect(events()[0]).toEqual({
			kind: "fix",
			repo: "acme/widgets",
			number: 14,
			criterion: 2,
			text: "Lists and reruns",
			label: "Split into two",
			criteria: ["Lists", "Reruns"],
			undone: false,
		});

		fireEvent.click(
			screen.getAllByRole("button", { name: "Undo Split into two" })[0],
		);
		expect(screen.getByText("Lists and reruns")).toBeTruthy();
		expect(screen.getByText("Flagged: Two checks in one")).toBeTruthy();
		await waitFor(() => expect(events()).toHaveLength(2));
		expect(events()[1]).toMatchObject({ criterion: 2, undone: true });
	});

	it("removes a criterion with Use and puts it back with Undo", () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Use Drop it" }));
		expect(criteria()).toHaveLength(2);
		expect(
			within(screen.getByLabelText("Removed criteria")).getByText("Works well"),
		).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Undo Drop it" }));
		expect(criteria()).toHaveLength(3);
		expect(screen.queryByLabelText("Removed criteria")).toBeNull();
	});

	it("shows a flag the agent adds to the open pane", () => {
		pane([
			{
				id: "u1",
				repo: "acme/widgets",
				number: 14,
				criterion: 1,
				flag: {
					reason: "No name rule",
					fixes: [{ label: "Name it", criteria: ["Saves under a given name"] }],
				},
			},
		]);
		expect(screen.getByText("Flagged: No name rule")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Use Name it" }));
		expect(screen.getByText("Saves under a given name")).toBeTruthy();
	});
});
