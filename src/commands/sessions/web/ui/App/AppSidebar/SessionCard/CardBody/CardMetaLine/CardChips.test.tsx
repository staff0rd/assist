// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BacklogItemSummary } from "../../../../../../../../backlog/web/ui/types";
import { cloneBadgeSessionIds } from "../../../Sidebar/SidebarBody/SessionList/SessionGroups/cloneBadgeSessionIds";
import type { SessionInfo } from "../../../../../types";
import { CloneBadgeContext } from "../../../useCloneBadgeContext";
import { InRepoGroupContext } from "../../../useInRepoGroupContext";
import { makeBacklogItemSummary } from "../../../../../../../../../test/mothers/makeBacklogItemSummary";
import { makeSessionInfo } from "../../../../../../../../../test/mothers/makeSessionInfo";

vi.mock(
	"../../../../../../../../backlog/web/ui/components/useJiraSite",
	() => ({
		useJiraSite: () => "acme.atlassian.net",
	}),
);

import { CardChips } from "./CardChips";

afterEach(cleanup);

const session = makeSessionInfo({ cwd: "/home/me/assist" });

function renderChips(grouped: boolean) {
	render(
		<MemoryRouter>
			<InRepoGroupContext.Provider value={grouped}>
				<CardChips session={session} />
			</InRepoGroupContext.Provider>
		</MemoryRouter>,
	);
}

describe("CardChips repo chip", () => {
	it("drops the repo chip when the group header already names it", () => {
		renderChips(true);

		expect(screen.queryByText("assist")).toBeNull();
	});

	it("keeps the repo chip on an ungrouped card", () => {
		renderChips(false);

		expect(screen.getByText("assist")).toBeTruthy();
	});
});

const repoGroup = {
	origin: "git@github.com:me/assist.git",
	clone: "/home/me/assist",
};

function renderBadgeCard(visible: SessionInfo[], subject: SessionInfo) {
	render(
		<MemoryRouter>
			<InRepoGroupContext.Provider value>
				<CloneBadgeContext.Provider value={cloneBadgeSessionIds(visible)}>
					<CardChips session={subject} />
				</CloneBadgeContext.Provider>
			</InRepoGroupContext.Provider>
		</MemoryRouter>,
	);
}

describe("CardChips clone badge", () => {
	const clone = makeSessionInfo({
		id: "1",
		cwd: "/home/me/assist",
		repoGroup,
	});
	const worktree = makeSessionInfo({
		id: "2",
		cwd: "/home/me/assist-3",
		repoGroup,
	});

	it("badges the clone session when a worktree sibling is visible", () => {
		renderBadgeCard([clone, worktree], clone);

		const badge = screen.getByLabelText("Clone — /home/me/assist");
		expect(badge.getAttribute("data-testid")).toBe("HomeOutlinedIcon");
		expect(screen.queryByText("clone")).toBeNull();
	});

	it("leaves a worktree session unbadged", () => {
		renderBadgeCard([clone, worktree], worktree);

		expect(screen.queryByLabelText("Clone — /home/me/assist")).toBeNull();
		expect(screen.queryByTestId("HomeOutlinedIcon")).toBeNull();
	});

	it("badges the clone when it is the repo's only session", () => {
		renderBadgeCard([clone], clone);

		expect(
			screen
				.getByLabelText("Clone — /home/me/assist")
				.getAttribute("data-testid"),
		).toBe("HomeOutlinedIcon");
	});

	it("leaves a session with no repo group unbadged", () => {
		const ungrouped = makeSessionInfo({ cwd: "/home/me/assist" });

		renderBadgeCard([ungrouped], ungrouped);

		expect(screen.queryByLabelText(/^Clone — /)).toBeNull();
	});
});

async function renderTrackerCard(
	cwd: string,
	items: BacklogItemSummary[],
	itemId = 7,
) {
	vi.stubGlobal(
		"fetch",
		vi.fn(() => Promise.resolve({ json: () => Promise.resolve(items) })),
	);
	const trackerSession = makeSessionInfo({
		cwd,
		activity: { kind: "backlog", itemId, startedAt: 0 },
	});
	await act(async () => {
		render(
			<MemoryRouter>
				<InRepoGroupContext.Provider value={false}>
					<CardChips session={trackerSession} />
				</InRepoGroupContext.Provider>
			</MemoryRouter>,
		);
	});
}

afterEach(() => vi.unstubAllGlobals());

describe("CardChips tracker chip", () => {
	it("shortens a GitHub issue from the item's own origin", async () => {
		await renderTrackerCard("/home/me/gh-own", [
			makeBacklogItemSummary({
				id: 7,
				origin: "github.com/acme/widgets",
				githubIssue: "acme/widgets#123",
			}),
		]);

		const link = await screen.findByRole("link", { name: "#123" });
		expect(link.getAttribute("href")).toBe(
			"https://github.com/acme/widgets/issues/123",
		);
	});

	it("shortens a GitHub issue from another repo to #N", async () => {
		await renderTrackerCard("/home/me/gh-other", [
			makeBacklogItemSummary({
				id: 7,
				origin: "github.com/acme/widgets",
				githubIssue: "other/thing#7",
			}),
		]);

		const link = await screen.findByRole("link", { name: "#7" });
		expect(link.getAttribute("href")).toBe(
			"https://github.com/other/thing/issues/7",
		);
		expect(link.getAttribute("title")).toBe("other/thing#7");
	});

	it("shortens a GitHub issue to #N when the item has no origin", async () => {
		await renderTrackerCard("/home/me/gh-none", [
			makeBacklogItemSummary({
				id: 7,
				githubIssue: "other/thing#7",
			}),
		]);

		const link = await screen.findByRole("link", { name: "#7" });
		expect(link.getAttribute("title")).toBe("other/thing#7");
	});

	it("still renders the Jira chip for a Jira-associated item", async () => {
		await renderTrackerCard("/home/me/jira", [
			makeBacklogItemSummary({
				id: 7,
				jiraKey: "BAD-671",
			}),
		]);

		const link = await screen.findByRole("link", { name: "BAD-671" });
		expect(link.getAttribute("href")).toBe(
			"https://acme.atlassian.net/browse/BAD-671",
		);
	});

	it("renders no tracker chip for an item with neither", async () => {
		await renderTrackerCard("/home/me/none", [
			makeBacklogItemSummary({
				id: 7,
			}),
		]);

		const external = screen
			.getAllByRole("link")
			.filter((link) => link.getAttribute("href")?.startsWith("https://"));
		expect(external).toEqual([]);
	});
});

const reviewSession = makeSessionInfo({
	cwd: "/home/me/assist",
	commandType: "assist",
	assistArgs: ["review", "12"],
});

function stubPrStatus(url: string | null) {
	vi.stubGlobal(
		"fetch",
		vi.fn(() =>
			Promise.resolve({
				json: () =>
					Promise.resolve({
						pr: url
							? { number: 12, title: "t", author: "me", createdAt: "", url }
							: null,
					}),
			}),
		),
	);
}

function renderClickableCard(subject: SessionInfo, onClick = () => {}) {
	render(
		<MemoryRouter>
			<InRepoGroupContext.Provider value={false}>
				<button type="button" onClick={onClick}>
					<CardChips session={subject} />
				</button>
			</InRepoGroupContext.Provider>
		</MemoryRouter>,
	);
}

const prUrl = "https://github.com/acme/repo/pull/12";

describe("CardChips PR number token", () => {
	it("links the target PR number to GitHub in a new tab", async () => {
		stubPrStatus(prUrl);
		renderClickableCard(reviewSession);

		const link = await screen.findByRole("link", { name: "#12" });
		expect(link.getAttribute("href")).toBe(prUrl);
		expect(link.getAttribute("target")).toBe("_blank");
	});

	it("does not activate the card when the number is clicked", async () => {
		stubPrStatus(prUrl);
		const onClick = vi.fn();
		renderClickableCard(reviewSession, onClick);

		const link = await screen.findByRole("link", { name: "#12" });
		fireEvent.mouseDown(link);
		fireEvent.click(link);

		expect(onClick).not.toHaveBeenCalled();
	});

	it("shows the number as plain text until the PR url resolves", async () => {
		stubPrStatus(null);
		renderClickableCard(reviewSession);

		await waitFor(() => expect(screen.getByText("#12")).toBeTruthy());
		expect(screen.queryByRole("link", { name: "#12" })).toBeNull();
	});

	for (const command of ["review", "review-pr-comments", "fix-conflict"]) {
		it(`shows the number for a ${command} session`, async () => {
			stubPrStatus(prUrl);
			renderClickableCard(
				makeSessionInfo({
					cwd: "/home/me/assist",
					commandType: "assist",
					assistArgs: [command, "12"],
				}),
			);

			expect(await screen.findByRole("link", { name: "#12" })).toBeTruthy();
		});
	}

	it("shows the number of the PR a session's prompt names", async () => {
		stubPrStatus(prUrl);
		renderClickableCard(
			makeSessionInfo({ cwd: "/home/me/assist", promptPr: 12 }),
		);

		const link = await screen.findByRole("link", { name: "#12" });
		expect(link.getAttribute("href")).toBe(prUrl);
	});

	it("prefers the review target PR over the prompt PR", async () => {
		stubPrStatus(prUrl);
		renderClickableCard({ ...reviewSession, promptPr: 34 });

		expect(await screen.findByRole("link", { name: "#12" })).toBeTruthy();
		expect(screen.queryByText("#34")).toBeNull();
	});

	it("renders no PR token for a session with no target PR", async () => {
		stubPrStatus(prUrl);
		renderClickableCard(session);

		expect(screen.getByText("assist")).toBeTruthy();
		expect(screen.queryByText("#12")).toBeNull();
	});
});

describe("CardChips prompt issue token", () => {
	const issueUrl = "https://github.com/acme/widgets/issues/548";

	it("links the issue a session's prompt names in a new tab", () => {
		renderClickableCard(
			makeSessionInfo({
				cwd: "/home/me/assist",
				promptIssue: "acme/widgets#548",
			}),
		);

		const link = screen.getByRole("link", { name: "#548" });
		expect(link.getAttribute("href")).toBe(issueUrl);
		expect(link.getAttribute("target")).toBe("_blank");
	});

	it("renders no issue token for a session with no prompt issue", () => {
		renderClickableCard(session);

		expect(screen.queryByRole("link", { name: /^#/ })).toBeNull();
	});

	it("skips the issue token when the item tracker already shows it", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(() =>
				Promise.resolve({
					json: () =>
						Promise.resolve([
							makeBacklogItemSummary({
								id: 7,
								githubIssue: "acme/widgets#548",
							}),
						]),
				}),
			),
		);
		await act(async () => {
			renderClickableCard(
				makeSessionInfo({
					cwd: "/home/me/prompt-dup",
					activity: { kind: "backlog", itemId: 7, startedAt: 0 },
					promptIssue: "Acme/Widgets#548",
				}),
			);
		});

		await screen.findByTitle("acme/widgets#548");
		expect(screen.getAllByRole("link", { name: "#548" })).toHaveLength(1);
	});
});
