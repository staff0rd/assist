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

beforeEach(() => {
	fetchMock.mockReset();
	fetchMock.mockResolvedValue({
		ok: true,
		status: 200,
		json: async () => ({ ok: true }),
	});
	vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

function story(number: number, title: string, pushed: boolean) {
	return {
		number,
		repo: "acme/widgets",
		title,
		narrative: { asA: "user", iWant: "a thing", soThat: "it helps" },
		criteria: [`${title} one`, `${title} two`],
		pushed,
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

function markToStandard(criterion: number) {
	const group = screen.getByRole("group", {
		name: `Verdict for criterion ${criterion}`,
	});
	fireEvent.click(within(group).getByRole("button", { name: "To standard" }));
}

describe("RefinePane", () => {
	it("lists the stories in order and opens on the first one not yet pushed", () => {
		pane();
		const rail = screen.getByRole("list", { name: "Stories" });
		expect(within(rail).getByText("#13 · Pushed")).toBeTruthy();
		expect(within(rail).getByText("#14 · To review")).toBeTruthy();
		expect(screen.getByLabelText("Story title")).toHaveProperty(
			"value",
			"Second",
		);
	});

	it("shows Push to GitHub only once every criterion is To standard, and pushes just that story", async () => {
		pane();
		markToStandard(1);
		expect(screen.queryByRole("button", { name: "Push to GitHub" })).toBeNull();
		markToStandard(2);

		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));

		await waitFor(() => expect(screen.getByText("Pushed")).toBeTruthy());
		expect(fetchMock).toHaveBeenCalledTimes(1);
		const [url, init] = fetchMock.mock.calls[0];
		expect(String(url)).toContain("/api/github-issue-refine/push");
		expect(JSON.parse(init.body)).toEqual({
			number: 14,
			repo: "acme/widgets",
			title: "Second",
			narrative: { asA: "user", iWant: "a thing", soThat: "it helps" },
			criteria: ["Second one", "Second two"],
		});
	});

	it("offers Push changes after a pushed story is edited", async () => {
		pane();
		markToStandard(1);
		markToStandard(2);
		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));
		await waitFor(() => expect(screen.getByText("Pushed")).toBeTruthy());

		fireEvent.change(screen.getByLabelText("Story title"), {
			target: { value: "Second, renamed" },
		});

		expect(screen.getByRole("button", { name: "Push changes" })).toBeTruthy();
	});

	it("shows the push error and keeps the story unpushed", async () => {
		fetchMock.mockResolvedValue({
			ok: false,
			status: 502,
			json: async () => ({ error: "gh: not found" }),
		});
		pane();
		markToStandard(1);
		markToStandard(2);
		fireEvent.click(screen.getByRole("button", { name: "Push to GitHub" }));

		await waitFor(() => expect(screen.getByText("gh: not found")).toBeTruthy());
		expect(screen.getByRole("button", { name: "Push to GitHub" })).toBeTruthy();
	});

	it("reports each story's verdicts and push state on Done", () => {
		const onDecision = pane();
		markToStandard(1);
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
