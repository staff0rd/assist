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
import { RefinePane } from "./RefinePane";

const fetchMock = vi.fn();

type Reply = { status: number; body: unknown };

const DIFF_READY: Reply = {
	status: 200,
	body: { status: "ready", diff: "@@ -1 +1 @@\n-1. Old\n+1. New" },
};
const PUSHED: Reply = {
	status: 200,
	body: { status: "pushed", body: "new body" },
};

function replies(diff: Reply, push: Reply = PUSHED) {
	fetchMock.mockImplementation(async (url: string) => {
		const reply = String(url).includes("/diff") ? diff : push;
		return {
			ok: reply.status < 400,
			status: reply.status,
			json: async () => reply.body,
		};
	});
}

function calls(path: string) {
	return fetchMock.mock.calls.filter(([url]) => String(url).includes(path));
}

beforeEach(() => {
	fetchMock.mockReset();
	replies(DIFF_READY);
	vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
});

function story(number: number, title: string, pushed: boolean) {
	return {
		number,
		repo: "acme/widgets",
		title,
		narrative: { asA: "user", iWant: "a thing", soThat: "it helps" },
		criteria: [`${title} one`, `${title} two`],
		pushed,
		openedBody: `${title} body`,
	};
}

const refine: RefinePreview = {
	epic: { number: 12, repo: "acme/widgets" },
	stories: [
		story(13, "First", true),
		story(14, "Second", false),
		story(15, "Third", false),
	],
};

const preview: PrPreview = {
	requestId: "r1",
	title: "Refine stories of acme/widgets#12",
	body: JSON.stringify(refine),
	prNumber: null,
	kind: "github-issue-refine",
};

function pane() {
	const onDecision = vi.fn();
	render(<RefinePane preview={preview} onDecision={onDecision} />);
	return onDecision;
}

function markGood(criterion: number) {
	const group = screen.getByRole("group", {
		name: `Verdict for criterion ${criterion}`,
	});
	fireEvent.click(within(group).getByRole("button", { name: "Good" }));
}

describe("RefinePane", () => {
	it("lists the stories in order and opens on the first one not yet pushed", () => {
		pane();
		const rail = screen.getByRole("list", { name: "Stories" });
		expect(within(rail).getByText("#13 · Pushed")).toBeTruthy();
		expect(within(rail).getByText("#14 · To review")).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Second" })).toBeTruthy();
	});

	it("edits the title, narrative and criteria behind an Edit button", () => {
		pane();
		expect(screen.queryByLabelText("Title")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Edit" }));
		fireEvent.change(screen.getByLabelText("Title"), {
			target: { value: "Second, renamed" },
		});
		fireEvent.change(screen.getByLabelText("so that"), {
			target: { value: "it helps more" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Done editing" }));

		expect(
			screen.getByRole("heading", { name: "Second, renamed" }),
		).toBeTruthy();
		expect(screen.getByText("it helps more")).toBeTruthy();
		expect(
			within(screen.getByRole("list", { name: "Stories" })).getByText(
				"Second, renamed",
			),
		).toBeTruthy();
	});

	async function pushAndApprove() {
		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));
		fireEvent.click(
			await screen.findByRole("button", { name: "Approve push" }),
		);
	}

	it("offers Push to GitHub before every criterion is Good, then shows the diff and writes only on approval", async () => {
		pane();
		markGood(1);

		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));
		expect(await screen.findByLabelText("Body diff")).toBeTruthy();
		expect(screen.getByText("+1. New")).toBeTruthy();
		expect(calls("/push")).toHaveLength(0);
		expect(JSON.parse(calls("/diff")[0][1].body)).toEqual({
			story: {
				number: 14,
				repo: "acme/widgets",
				title: "Second",
				narrative: { asA: "user", iWant: "a thing", soThat: "it helps" },
				criteria: ["Second one", "Second two"],
			},
			openedBody: "Second body",
		});

		fireEvent.click(screen.getByRole("button", { name: "Approve push" }));

		await waitFor(() => expect(screen.getByText("Pushed")).toBeTruthy());
		expect(calls("/push")).toHaveLength(1);
		expect(JSON.parse(calls("/push")[0][1].body).openedBody).toBe(
			"Second body",
		);
	});

	it("writes nothing when the diff is cancelled", async () => {
		pane();
		markGood(1);
		markGood(2);
		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));
		fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

		expect(calls("/push")).toHaveLength(0);
		expect(
			await screen.findByRole("button", { name: "Push to GitHub" }),
		).toBeTruthy();
	});

	it("refuses and shows what changed when the body moved on GitHub after the pane opened", async () => {
		replies({
			status: 200,
			body: {
				status: "changed",
				diff: "@@ -1 +1 @@\n-Second body\n+Edited elsewhere",
			},
		});
		pane();
		markGood(1);
		markGood(2);
		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));

		expect(
			await screen.findByText("acme/widgets#14 changed on GitHub"),
		).toBeTruthy();
		expect(screen.getByText("+Edited elsewhere")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Approve push" })).toBeNull();
		expect(calls("/push")).toHaveLength(0);
	});

	it("pushes the next change against the body it just wrote", async () => {
		pane();
		markGood(1);
		markGood(2);
		await pushAndApprove();
		await waitFor(() => expect(screen.getByText("Pushed")).toBeTruthy());

		fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
		fireEvent.change(screen.getByLabelText("Title"), {
			target: { value: "Second, renamed" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Done editing" }));
		fireEvent.click(
			await screen.findByRole("button", { name: "Push changes" }),
		);

		await screen.findByRole("button", { name: "Approve push" });
		expect(JSON.parse(calls("/diff")[1][1].body).openedBody).toBe("new body");
	});

	it("shows the push error and keeps the story unpushed", async () => {
		replies(DIFF_READY, { status: 502, body: { error: "gh: not found" } });
		pane();
		markGood(1);
		markGood(2);
		await pushAndApprove();

		await waitFor(() => expect(screen.getByText("gh: not found")).toBeTruthy());
		expect(
			await screen.findByRole("button", { name: "Push to GitHub" }),
		).toBeTruthy();
	});

	it("offers no push on a story that matches GitHub", () => {
		pane();
		fireEvent.click(
			within(screen.getByRole("list", { name: "Stories" })).getByText("First"),
		);
		expect(screen.queryByRole("button", { name: "Push to GitHub" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Push changes" })).toBeNull();
	});

	it("keeps verdicts and edits when the pane is reopened on the same proposal", () => {
		pane();
		markGood(1);
		fireEvent.click(screen.getByRole("button", { name: "Edit" }));
		fireEvent.change(screen.getByLabelText("Title"), {
			target: { value: "Second, renamed" },
		});
		cleanup();

		pane();

		expect(
			screen.getByRole("heading", { name: "Second, renamed" }),
		).toBeTruthy();
		const group = screen.getByRole("group", {
			name: "Verdict for criterion 1",
		});
		expect(
			within(group)
				.getByRole("button", { name: "Good" })
				.getAttribute("aria-pressed"),
		).toBe("true");
	});

	it("reports each story's verdicts and push state on Done", () => {
		const onDecision = pane();
		markGood(1);
		fireEvent.click(screen.getByRole("button", { name: "Done" }));

		const [decision, details] = onDecision.mock.calls[0];
		expect(decision).toBe("approve");
		expect(JSON.parse(details.body)).toEqual([
			{
				number: 13,
				repo: "acme/widgets",
				pushed: true,
				verdicts: [null, null],
			},
			{
				number: 14,
				repo: "acme/widgets",
				pushed: false,
				verdicts: ["ok", null],
			},
			{
				number: 15,
				repo: "acme/widgets",
				pushed: false,
				verdicts: [null, null],
			},
		]);
	});
});
