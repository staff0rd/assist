// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import { NodeSelectionContext } from "../useNodeSelectionContext";
import {
	type RepoSelection,
	RepoSelectionContext,
} from "../useRepoSelectionContext";
import { savePersistedComments } from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PersistedComment";
import { PhoneSessionPreview } from "./PhoneSessionPreview";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

const backlogItem: PrPreview = {
	requestId: "r1",
	title: "Backlog-item previews show question status",
	body: "**Type:** story\n\n## Description\n\nA pending preview looks like an idle prompt.\n\n## Plan\n\nPhase 1",
	prNumber: null,
	kind: "backlog-item",
	itemType: "story",
	canStart: true,
};

function renderPreview(preview: PrPreview) {
	const onDecision = vi.fn();
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<PhoneSessionPreview
				preview={preview}
				session={makeSessionInfo({ id: "s1" })}
				keyboardOpen={false}
				sendInput={vi.fn()}
				onDecision={onDecision}
			/>
		</ThemeProvider>,
	);
	return onDecision;
}

const card = () => within(screen.getByTestId("phone-preview-card"));
const sheet = () => within(screen.getByTestId("phone-review-sheet"));

const closeButton = () =>
	card().getByRole("button", { name: "Close without deciding" });

describe("PhoneSessionPreview", () => {
	it("closes a sign-off without a decision from the card's X", () => {
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(closeButton());
		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"reject",
			expect.objectContaining({ dismissed: true }),
		);
	});

	it.each([
		["a sign-off", backlogItem, "Review full item"],
		[
			"a pane of its own",
			{
				...backlogItem,
				kind: "miro-board" as const,
				body: JSON.stringify({ boxes: [] }),
			},
			"Review",
		],
	])(
		"returns from the sheet of %s with Back, which has no X",
		async (_, preview, review) => {
			const onDecision = renderPreview(preview);
			fireEvent.click(card().getByRole("button", { name: review }));
			expect(
				sheet().queryByRole("button", { name: "Close without deciding" }),
			).toBe(null);

			fireEvent.click(screen.getByRole("button", { name: "Back" }));

			await waitFor(() =>
				expect(screen.queryByTestId("phone-review-sheet")).toBe(null),
			);
			expect(closeButton()).toBeTruthy();
			expect(onDecision).not.toHaveBeenCalled();
		},
	);

	it("shows the kind, title and summary of a backlog item", () => {
		renderPreview(backlogItem);
		expect(card().getByText("Backlog item · story")).toBeTruthy();
		expect(
			card().getByText("Backlog-item previews show question status"),
		).toBeTruthy();
		expect(
			card().getByText("A pending preview looks like an idle prompt."),
		).toBeTruthy();
	});

	it.each([
		["Approve", "approve", undefined],
		["Approve + start", "approve", true],
		["Reject", "reject", undefined],
	])("sends %s from the card", (name, decision, autostart) => {
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(card().getByRole("button", { name }));
		expect(onDecision).toHaveBeenCalledOnce();
		const [sent, details] = onDecision.mock.calls[0] ?? [];
		expect(sent).toBe(decision);
		expect(details.autostart).toBe(autostart);
		expect(details.comments).toEqual([]);
	});

	it("offers Approve + start only when the item can start", () => {
		renderPreview({ ...backlogItem, canStart: false });
		expect(card().queryByRole("button", { name: "Approve + start" })).toBe(
			null,
		);
		renderPreview({ ...backlogItem, kind: "pr", requestId: "r2" });
		expect(
			screen.getAllByTestId("phone-preview-card")[1]?.textContent,
		).not.toContain("Approve + start");
	});

	it("shows what a new session is, where it starts and its prompt, on the card and in the sheet", () => {
		const onDecision = renderPreview({
			requestId: "r1",
			title: "New session",
			body: "Fix the thing",
			prNumber: null,
			kind: "new-session",
			newSession: {
				type: "prompt",
				repo: "target",
				branch: { name: "feat/x", start: "held" },
			},
		});
		const expectSession = (view: ReturnType<typeof card>) => {
			expect(view.getByText("Prompt")).toBeTruthy();
			expect(view.getByText("New session")).toBeTruthy();
			const band = within(view.getByTestId("new-session-band"));
			expect(band.getByText("target")).toBeTruthy();
			expect(band.getByText("feat/x")).toBeTruthy();
			expect(band.getByText(/another session may be using/)).toBeTruthy();
			expect(view.getByText("Fix the thing")).toBeTruthy();
			expect(view.queryByRole("button", { name: "Approve" })).toBeNull();
			return view.getByRole("button", { name: "Start session" });
		};

		expectSession(card());
		fireEvent.click(card().getByRole("button", { name: "Read prompt" }));
		fireEvent.click(expectSession(sheet()));

		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"approve",
			expect.objectContaining({ comments: [] }),
		);
	});

	it("sets a new session's switches on the card, carries them to the sheet and sends them", () => {
		const onDecision = renderPreview({
			requestId: "r1",
			title: "New session",
			body: "Fix the thing",
			prNumber: null,
			kind: "new-session",
			newSession: { type: "bug", repo: "target", yolo: true },
		});
		const toggle = (view: ReturnType<typeof card>, name: string) =>
			view.getByLabelText<HTMLInputElement>(name);
		expect(toggle(card(), "Yolo").checked).toBe(true);
		expect(toggle(card(), "Auto start").checked).toBe(false);

		fireEvent.click(toggle(card(), "Yolo"));
		fireEvent.click(toggle(card(), "Auto start"));
		fireEvent.click(card().getByRole("button", { name: "Read prompt" }));
		expect(toggle(sheet(), "Yolo").checked).toBe(false);
		expect(toggle(sheet(), "Auto start").checked).toBe(true);
		fireEvent.click(sheet().getByRole("button", { name: "Start session" }));

		expect(onDecision).toHaveBeenCalledExactlyOnceWith(
			"approve",
			expect.objectContaining({
				newSession: { yolo: false, autoStart: true },
			}),
		);
	});

	it("offers only Yolo for a new prompt session", () => {
		renderPreview({
			requestId: "r1",
			title: "New session",
			body: "Fix the thing",
			prNumber: null,
			kind: "new-session",
			newSession: { type: "prompt", repo: "target", yolo: false },
		});
		expect(card().queryByLabelText("Auto start")).toBeNull();
		expect(card().getByLabelText("Yolo")).toBeTruthy();
	});

	it("opens the review sheet with the rendered body and rejects with a reason", () => {
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(card().getByRole("button", { name: "Review full item" }));
		expect(sheet().getByRole("heading", { name: "Description" })).toBeTruthy();

		fireEvent.change(sheet().getByPlaceholderText("Optional"), {
			target: { value: "  Split it up  " },
		});
		fireEvent.click(sheet().getByRole("button", { name: "Reject" }));
		expect(onDecision).toHaveBeenCalledWith(
			"reject",
			expect.objectContaining({ reason: "Split it up", comments: [] }),
		);
	});

	it("sends a reason the iOS keyboard has not committed when Reject is tapped", () => {
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(card().getByRole("button", { name: "Review full item" }));
		const field = sheet().getByPlaceholderText<HTMLInputElement>("Optional");
		field.focus();
		field.value = "Needs a repro";
		fireEvent.click(sheet().getByRole("button", { name: "Reject" }));
		expect(onDecision).toHaveBeenCalledWith(
			"reject",
			expect.objectContaining({ reason: "Needs a repro" }),
		);
		expect(document.activeElement).not.toBe(field);
	});

	it("rejects with the reason and every queued comment with its excerpt", () => {
		savePersistedComments("r1", [
			{ quote: "idle prompt", note: "Name the status", start: 0, end: 0 },
			{ quote: "Phase 1", note: "Add a test phase", start: 0, end: 0 },
		]);
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(card().getByRole("button", { name: "Review full item" }));
		fireEvent.change(sheet().getByPlaceholderText("Optional"), {
			target: { value: "See comments" },
		});
		fireEvent.click(sheet().getByRole("button", { name: "Reject" }));
		expect(onDecision).toHaveBeenCalledWith(
			"reject",
			expect.objectContaining({
				reason: "See comments",
				comments: [
					{ quote: "idle prompt", note: "Name the status" },
					{ quote: "Phase 1", note: "Add a test phase" },
				],
			}),
		);
	});

	it("sends a Slack thread reply's also-to-channel choice from the sheet", () => {
		const onDecision = renderPreview({
			...backlogItem,
			kind: "slack-post",
			alsoToChannel: true,
		});
		fireEvent.click(card().getByRole("button", { name: "Review" }));
		const toggle = sheet().getByLabelText<HTMLInputElement>(
			"Also send to channel",
		);
		expect(toggle.checked).toBe(true);

		fireEvent.click(toggle);
		fireEvent.click(sheet().getByRole("button", { name: "Approve" }));
		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({ alsoToChannel: false }),
		);
	});

	it("approves and starts from the sheet", () => {
		const onDecision = renderPreview(backlogItem);
		fireEvent.click(card().getByRole("button", { name: "Review full item" }));
		fireEvent.click(sheet().getByRole("button", { name: "Approve + start" }));
		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({ autostart: true }),
		);
		expect(onDecision.mock.calls[0]?.[1].reason).toBeUndefined();
	});

	it("shows no node picker with a single node", () => {
		renderPreview(backlogItem);
		expect(card().queryByRole("button", { name: "Start on node" })).toBe(null);
	});

	it("gives show previews only the X", () => {
		const onDecision = renderPreview({
			requestId: "r3",
			title: "Links",
			body: "Some text",
			prNumber: null,
			kind: "show",
		});
		expect(card().queryByRole("button", { name: "Approve" })).toBe(null);
		expect(card().queryByRole("button", { name: "Reject" })).toBe(null);
		expect(card().queryByRole("button", { name: "Close" })).toBe(null);
		fireEvent.click(closeButton());
		expect(onDecision).toHaveBeenCalledWith(
			"reject",
			expect.objectContaining({ comments: [], dismissed: true }),
		);
	});

	it("reviews a miro-board preview in its own pane", () => {
		renderPreview({
			requestId: "r4",
			title: "Pick boxes",
			body: JSON.stringify({ boxes: [] }),
			prNumber: null,
			kind: "miro-board",
		});
		expect(card().queryByRole("button", { name: "Approve" })).toBe(null);
		fireEvent.click(card().getByRole("button", { name: "Review" }));
		expect(sheet().getByRole("button", { name: "Extract boxes" })).toBeTruthy();
	});
});

const clones: Record<string, string> = {
	wsl: "/git/repo",
	win: String.raw`C:\git\repo`,
};

const repoSelection: RepoSelection = {
	repos: ["/git/repo"],
	selectedCwd: "/git/repo",
	selectedNode: "win",
	worktreeCwd: "/git/repo",
	setSelectedCwd: () => {},
	cloneOn: (_cwd, node) => clones[node ?? "wsl"],
	originOf: (cwd) => (cwd === "/git/repo" ? "github.com/me/repo" : undefined),
	pinOf: () => undefined,
};

function renderOnNodes(names: string[]) {
	const onDecision = vi.fn();
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<NodeSelectionContext.Provider
				value={{
					nodes: {
						local: "wsl",
						links: names
							.filter((name) => name !== "wsl")
							.map((name) => ({
								name,
								url: `http://${name}:3100`,
								state: "connected",
							})),
					},
					names,
					visible: names.length > 1,
					selected: "wsl",
					select: () => {},
				}}
			>
				<RepoSelectionContext.Provider value={repoSelection}>
					<PhoneSessionPreview
						preview={backlogItem}
						session={makeSessionInfo({ id: "s1", cwd: "/git/repo" })}
						keyboardOpen={false}
						sendInput={vi.fn()}
						onDecision={onDecision}
					/>
				</RepoSelectionContext.Provider>
			</NodeSelectionContext.Provider>
		</ThemeProvider>,
	);
	return onDecision;
}

function menuItem(node: string): HTMLElement {
	const item = screen
		.getAllByRole("menuitem")
		.find((element) => element.textContent?.startsWith(node));
	if (!item) throw new Error(`no menu item for ${node}`);
	return item;
}

describe("PhoneSessionPreview node picker", () => {
	it("defaults to the top nav node and starts the run there", () => {
		const onDecision = renderOnNodes(["wsl", "win"]);

		expect(
			card().getByRole("button", { name: "Start on node" }).textContent,
		).toBe("win");
		fireEvent.click(card().getByRole("button", { name: "Approve + start" }));

		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({
				autostart: true,
				startOn: { node: "win", cwd: String.raw`C:\git\repo` },
			}),
		);
	});

	it("starts on another node picked in the sheet, in its clone", () => {
		const onDecision = renderOnNodes(["wsl", "win"]);

		fireEvent.click(card().getByRole("button", { name: "Review full item" }));
		fireEvent.click(sheet().getByRole("button", { name: "Start on node" }));
		fireEvent.click(menuItem("wsl"));
		fireEvent.click(sheet().getByRole("button", { name: "Approve + start" }));

		expect(onDecision).toHaveBeenCalledWith(
			"approve",
			expect.objectContaining({
				autostart: true,
				startOn: { node: "wsl", cwd: "/git/repo" },
			}),
		);
	});

	it("disables a node with no clone of the repo", () => {
		renderOnNodes(["wsl", "win", "mac"]);

		fireEvent.click(card().getByRole("button", { name: "Start on node" }));
		const mac = menuItem("mac");

		expect(mac.getAttribute("aria-disabled")).toBe("true");
		expect(mac.textContent).toContain("no clone");
	});

	it("sends no node on plain Approve", () => {
		const onDecision = renderOnNodes(["wsl", "win"]);

		fireEvent.click(card().getByRole("button", { name: "Approve" }));

		const details = onDecision.mock.calls[0]?.[1];
		expect(details.autostart).toBeUndefined();
		expect(details.startOn).toBeUndefined();
	});
});
