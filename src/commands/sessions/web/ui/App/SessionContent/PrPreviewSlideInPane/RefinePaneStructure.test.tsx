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
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import type { SessionInfo } from "../../../types";
import { RefinePane } from "./RefinePane";

const fetchMock = vi.fn();

const REPLIES: Record<string, unknown> = {
	"/create": { status: "created", number: 31, body: "created body" },
	"/close": { status: "closed" },
	"/order": { status: "saved" },
	"/event": { ok: true, message: "typed" },
};

beforeEach(() => {
	fetchMock.mockReset();
	fetchMock.mockImplementation(async (url: string, init: { body: string }) => {
		const path = Object.keys(REPLIES).find((p) => String(url).includes(p));
		const preview = path === "/create" && JSON.parse(init.body).preview;
		const body = preview
			? {
					status: "ready",
					diff: "@@ -0,0 +1 @@\n+1. Moved",
					title: { from: "", to: "X" },
				}
			: (REPLIES[path ?? ""] ?? {});
		return { ok: true, status: 200, json: async () => body };
	});
	vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
});

function story(number: number, title: string) {
	return {
		number,
		repo: "acme/widgets",
		title,
		criteria: [`${title} one`, `${title} two`],
		matchesGitHub: false,
		openedBody: `${title} body`,
	};
}

const refine: RefinePreview = {
	epic: { number: 12, repo: "acme/widgets" },
	stories: [story(13, "First"), story(14, "Second"), story(15, "Third")],
};

const preview: PrPreview = {
	requestId: "r1",
	title: "Refine stories of acme/widgets#12",
	body: JSON.stringify(refine),
	prNumber: null,
	kind: "github-issue-refine",
};

const session = { id: "7", name: "refiner", status: "running" } as SessionInfo;

function pane() {
	render(
		<RefinePane preview={preview} session={session} onDecision={vi.fn()} />,
	);
}

const calls = (path: string) =>
	fetchMock.mock.calls
		.filter(([url]) => String(url).includes(path))
		.map(([, init]) => JSON.parse(init.body));

const events = () => calls("/event").map((call) => call.event);

const rail = () => screen.getByRole("list", { name: "Stories" });

function railTitles() {
	return within(rail())
		.getAllByRole("button", { name: /·/ })
		.map((button) => button.textContent);
}

describe("RefinePane structure", () => {
	it("reorders stories, reports each move, and saves the order to the epic only on Save order", async () => {
		pane();
		expect(screen.queryByRole("button", { name: "Save order" })).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Move #15 Third up" }));

		expect(railTitles()).toEqual([
			"1#13 · To reviewFirst",
			"2#15 · To reviewThird",
			"3#14 · To reviewSecond",
		]);
		await waitFor(() => expect(events()).toHaveLength(1));
		expect(events()[0]).toMatchObject({ kind: "order", saved: false });
		expect(calls("/order")).toHaveLength(0);

		fireEvent.click(screen.getByRole("button", { name: "Save order" }));

		await waitFor(() => expect(calls("/order")).toHaveLength(1));
		expect(calls("/order")[0]).toEqual({
			epic: { number: 12, repo: "acme/widgets" },
			stories: [13, 15, 14].map((number) => ({ repo: "acme/widgets", number })),
		});
		await waitFor(() =>
			expect(screen.queryByRole("button", { name: "Save order" })).toBeNull(),
		);
		expect(events()[1]).toMatchObject({ kind: "order", saved: true });
	});

	it("moves a criterion to a new story and creates it on GitHub as a sub-issue after approval", async () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Move criterion 2" }));
		fireEvent.click(
			screen.getByRole("menuitem", { name: "Move to a new story" }),
		);

		expect(screen.queryByText("First two")).toBeNull();
		await waitFor(() => expect(events()).toHaveLength(1));
		expect(events()[0]).toEqual({
			kind: "move",
			repo: "acme/widgets",
			number: 13,
			criterion: 2,
			text: "First two",
			to: { repo: "acme/widgets", number: 0, title: "" },
		});

		fireEvent.click(within(rail()).getByText("Untitled"));
		fireEvent.change(screen.getByLabelText("Title"), {
			target: { value: "Moved out" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Done editing" }));
		fireEvent.click(screen.getByRole("button", { name: "Create on GitHub" }));
		fireEvent.click(
			await screen.findByRole("button", { name: "Approve create" }),
		);

		await waitFor(() => expect(within(rail()).getByText(/#31 ·/)).toBeTruthy());
		const [previewCall, createCall] = calls("/create");
		expect(previewCall.preview).toBe(true);
		expect(createCall).toEqual({
			story: {
				repo: "acme/widgets",
				title: "Moved out",
				criteria: ["First two"],
			},
			epic: { number: 12, repo: "acme/widgets" },
			preview: false,
		});
		await waitFor(() =>
			expect(events().at(-1)).toMatchObject({
				kind: "story",
				action: "created",
				number: 31,
			}),
		);
		expect(screen.queryByRole("button", { name: "Save order" })).toBeNull();
	});

	it("moves a criterion to another story in the set, keeping its verdict", async () => {
		pane();
		const group = screen.getByRole("group", {
			name: "Verdict for criterion 1",
		});
		fireEvent.click(within(group).getByRole("button", { name: "Good" }));
		fireEvent.click(screen.getByRole("button", { name: "Move criterion 1" }));
		fireEvent.click(
			screen.getByRole("menuitem", { name: "Move to #15 Third" }),
		);
		fireEvent.click(within(rail()).getByText("Third"));

		expect(screen.getByText("First one")).toBeTruthy();
		const moved = screen.getByRole("group", {
			name: "Verdict for criterion 3",
		});
		expect(
			within(moved)
				.getByRole("button", { name: "Good" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		await waitFor(() =>
			expect(events().at(-1)).toMatchObject({
				kind: "move",
				to: { repo: "acme/widgets", number: 15 },
			}),
		);
	});

	it("adds a criterion and reports it as an edit", async () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Add criterion" }));
		fireEvent.change(screen.getByLabelText("New criterion"), {
			target: { value: "First three" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Add" }));

		expect(screen.getByText("First three")).toBeTruthy();
		await waitFor(() =>
			expect(events()[0]).toEqual({
				kind: "edit",
				repo: "acme/widgets",
				number: 13,
				changes: ['criterion 3 added: "First three"'],
			}),
		);
	});

	it("marks a story to close and closes it as not planned only when Close is pressed", async () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Remove story" }));

		expect(within(rail()).getByText("#13 · To close")).toBeTruthy();
		expect(calls("/close")).toHaveLength(0);

		fireEvent.click(screen.getByRole("button", { name: "Close #13" }));

		await waitFor(() =>
			expect(within(rail()).getByText("#13 · Closed")).toBeTruthy(),
		);
		expect(calls("/close")).toEqual([
			{
				repo: "acme/widgets",
				number: 13,
				epic: { number: 12, repo: "acme/widgets" },
			},
		]);
		expect(events().map((e) => e.action)).toEqual(["to-close", "closed"]);
	});

	it("keeps a story marked to close without writing to GitHub", () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Remove story" }));
		fireEvent.click(screen.getByRole("button", { name: "Keep" }));

		expect(within(rail()).getByText("#13 · To review")).toBeTruthy();
		expect(calls("/close")).toHaveLength(0);
	});

	it("adds a story, opens it for editing, and keeps it across a reload", async () => {
		pane();
		fireEvent.click(screen.getByRole("button", { name: "Add story" }));
		fireEvent.change(screen.getByLabelText("Title"), {
			target: { value: "Brand new" },
		});
		await waitFor(() =>
			expect(events()[0]).toMatchObject({ kind: "story", action: "added" }),
		);
		cleanup();

		pane();

		expect(within(rail()).getByText("Brand new")).toBeTruthy();
		expect(within(rail()).getByText("New · To review")).toBeTruthy();
	});
});
