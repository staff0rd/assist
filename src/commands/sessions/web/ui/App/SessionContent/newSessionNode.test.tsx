// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import { renderWithTheme } from "../../../../../../test/renderWithTheme";
import type { NewSessionDetails } from "../../../../shared/newSessionDetailsSchema";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { PhoneSessionPreview } from "../../PhoneShell/PhoneSessionPreview";
import type { NodesState } from "../../types";
import { NodeSelectionContext } from "../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../useRepoSelectionContext";
import { PrPreviewPane } from "./PrPreviewSlideInPane/PrPreviewPane";

const clones: Record<string, string> = {
	wsl: "/git/target",
	win: String.raw`C:\git\target`,
	laptop: "/Users/me/target",
};

const links: NodesState["links"] = (
	[
		["win", "connected"],
		["mac", "connected"],
		["laptop", "disconnected"],
	] as const
).map(([name, state]) => ({ name, state, url: `http://${name}:3100` }));

const macLocation = vi.fn(() => ({}));
const branchStart = vi.fn<(query: URLSearchParams) => Promise<object>>();

beforeEach(() => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async (input: string) => {
			const url = new URL(input, "http://localhost");
			return Response.json(
				url.pathname === "/api/branch-start"
					? await branchStart(url.searchParams)
					: macLocation(),
			);
		}),
	);
});

afterEach(() => {
	cleanup();
	localStorage.clear();
	vi.unstubAllGlobals();
	macLocation.mockReset().mockReturnValue({});
	branchStart.mockReset();
});

type Options = Partial<NewSessionDetails> & {
	sessionId?: string;
	nodeLinks?: NodesState["links"];
};

describe.each(["desktop pane", "phone card", "phone sheet"])(
	"the node selector on a new session's %s",
	(surface) => {
		function renderPreview({
			sessionId = "s1",
			nodeLinks = links,
			...details
		}: Options = {}) {
			const onDecision = vi.fn();
			const preview: PrPreview = {
				requestId: "r1",
				title: "New session",
				body: "Fix the thing",
				prNumber: null,
				kind: "new-session",
				newSession: {
					type: "bug",
					repo: "target",
					origin: "github.com/me/target",
					yolo: false,
					...details,
				},
			};
			const names = ["wsl", ...nodeLinks.map(({ name }) => name)];
			renderWithTheme(
				<NodeSelectionContext.Provider
					value={{
						nodes: { local: "wsl", links: nodeLinks },
						names,
						visible: names.length > 1,
						selected: "win",
						select: () => {},
					}}
				>
					<RepoSelectionContext.Provider
						value={{
							repos: ["/git/asking", "/git/target"],
							selectedCwd: "/git/asking",
							selectedNode: "win",
							worktreeCwd: "/git/asking",
							setSelectedCwd: () => {},
							cloneOn: (cwd, node) =>
								cwd === "/git/target" ? clones[node ?? "wsl"] : undefined,
							originOf: (cwd) => cwd.replace("/git/", "github.com/Me/"),
							pinOf: () => undefined,
						}}
					>
						{surface === "desktop pane" ? (
							<PrPreviewPane
								preview={preview}
								sessionId={sessionId}
								cwd="/git/asking"
								onDecision={onDecision}
							/>
						) : (
							<PhoneSessionPreview
								preview={preview}
								session={makeSessionInfo({ id: sessionId, cwd: "/git/asking" })}
								keyboardOpen={false}
								sendInput={vi.fn()}
								onDecision={onDecision}
							/>
						)}
					</RepoSelectionContext.Provider>
				</NodeSelectionContext.Provider>,
				{ mode: "dark" },
			);
			if (surface === "phone sheet")
				fireEvent.click(screen.getByRole("button", { name: "Read prompt" }));
			return onDecision;
		}

		const view = () => {
			if (surface === "desktop pane") return within(document.body);
			return within(
				screen.getByTestId(
					surface === "phone card"
						? "phone-preview-card"
						: "phone-review-sheet",
				),
			);
		};
		const picker = () =>
			view().queryByRole("button", { name: "Start on node" });
		const startButton = () =>
			view().getByRole<HTMLButtonElement>("button", { name: "Start session" });
		const openMenu = () => fireEvent.click(picker() as HTMLElement);
		const menuItem = (node: string) =>
			screen
				.getAllByRole("menuitem")
				.find((item) => item.textContent?.startsWith(node)) as HTMLElement;
		const pick = (node: string) => {
			openMenu();
			fireEvent.click(menuItem(node));
		};
		const decided = (onDecision: ReturnType<typeof renderPreview>) =>
			onDecision.mock.calls[0]?.[1].newSession;

		it.each([
			["s1", "wsl"],
			["win:3", "win"],
		])(
			"opens on the node session %s runs on, and names no node on approval",
			(sessionId, node) => {
				const onDecision = renderPreview({ sessionId });
				expect(picker()?.textContent).toBe(node);
				fireEvent.click(startButton());
				expect(decided(onDecision)).toEqual({ yolo: false, autoStart: false });
			},
		);

		it("starts on the picked node, in its clone, with the other settings", () => {
			const onDecision = renderPreview();
			fireEvent.click(view().getByLabelText("Yolo"));
			pick("win");
			expect(picker()?.textContent).toBe("win");
			fireEvent.click(startButton());
			expect(decided(onDecision)).toEqual({
				yolo: true,
				autoStart: false,
				startOn: { node: "win", cwd: clones.win },
			});
		});

		it("names no node once the asking session's node is picked again", () => {
			const onDecision = renderPreview();
			pick("win");
			pick("wsl");
			fireEvent.click(startButton());
			expect(decided(onDecision)).not.toHaveProperty("startOn");
		});

		it.each([
			["mac", "no clone"],
			["laptop", "offline"],
		])("lists %s as %s and does not let it be picked", (node, reason) => {
			renderPreview();
			openMenu();
			expect(menuItem(node).textContent).toBe(`${node}${reason}`);
			expect(menuItem(node).getAttribute("aria-disabled")).toBe("true");
		});

		it("finds a clone the repo list does not know", async () => {
			macLocation.mockReturnValue({ cwd: "/elsewhere/target" });
			const onDecision = renderPreview();
			openMenu();
			await waitFor(() =>
				expect(menuItem("mac").getAttribute("aria-disabled")).toBeNull(),
			);
			fireEvent.click(menuItem("mac"));
			fireEvent.click(startButton());
			expect(decided(onDecision).startOn).toEqual({
				node: "mac",
				cwd: "/elsewhere/target",
			});
		});

		describe("with a node kept from the last preview", () => {
			const kept = (node: string, cwd: string) => ({
				settings: {
					yolo: true,
					autoStart: true,
					startOn: { node, cwd },
				},
			});

			it("opens on it and starts there", () => {
				const onDecision = renderPreview(kept("win", clones.win as string));
				expect(picker()?.textContent).toBe("win");
				fireEvent.click(startButton());
				expect(decided(onDecision)).toEqual(
					kept("win", clones.win as string).settings,
				);
			});

			it("opens on it while its clone is still being looked up", () => {
				const onDecision = renderPreview(kept("mac", "/elsewhere/target"));
				expect(picker()?.textContent).toBe("mac");
				fireEvent.click(startButton());
				expect(decided(onDecision).startOn).toEqual({
					node: "mac",
					cwd: "/elsewhere/target",
				});
			});

			it("falls back to the default when its clone is gone", async () => {
				macLocation.mockReturnValue({ cloneTarget: "/git/target" });
				renderPreview(kept("mac", "/elsewhere/target"));
				await waitFor(() => expect(picker()?.textContent).toBe("wsl"));
			});

			it.each([
				["has gone offline", "laptop"],
				["is no longer linked", "gone"],
			])("falls back to the default when it %s", (_, node) => {
				const onDecision = renderPreview(kept(node, "/Users/me/target"));
				expect(picker()?.textContent).toBe("wsl");
				fireEvent.click(startButton());
				expect(decided(onDecision)).toEqual({ yolo: true, autoStart: true });
			});
		});

		it("shows only a pinned node, locked", () => {
			const onDecision = renderPreview({ pin: "win" });
			expect(picker()).toBeNull();
			const caption = view().getByText("sessions.node").parentElement;
			expect(caption?.textContent).toBe("Pinned by sessions.node");
			expect(caption?.parentElement?.textContent).toBe(
				"Pinned by sessions.nodewin",
			);
			expect(view().queryByRole("alert")).toBeNull();
			fireEvent.click(startButton());
			expect(decided(onDecision)).not.toHaveProperty("startOn");
		});

		it.each([
			["laptop", links, "link disconnected"],
			["gone", links, "not linked"],
			["gone", [], "not linked"],
		])(
			"says why pinned node %s is unavailable and disables the start",
			(pin, nodeLinks, reason) => {
				renderPreview({ pin, nodeLinks });
				expect(view().getByRole("alert").textContent).toBe(
					`${pin} unavailable: ${reason}. This repo only runs on ${pin}.`,
				);
				expect(startButton().disabled).toBe(true);
			},
		);

		it("disables the start when the pinned node has no clone", async () => {
			macLocation.mockReturnValue({ cloneTarget: "/git/target" });
			renderPreview({ pin: "mac" });
			expect((await view().findByRole("alert")).textContent).toContain(
				"mac unavailable: no clone of this repo.",
			);
			expect(startButton().disabled).toBe(true);
		});

		it.each<[string, Options]>([
			["there is only one node", { nodeLinks: [] }],
			["the asking node does not say the repo's origin", { origin: undefined }],
		])("shows no selector when %s", (_, options) => {
			renderPreview(options);
			expect(picker()).toBeNull();
			expect(startButton().disabled).toBe(false);
		});

		describe("with a named branch", () => {
			const named: Options = {
				type: "prompt",
				branch: { name: "feat/x", start: "new" },
			};
			const band = () => view().getByTestId("new-session-band").textContent;
			const startsAs = (branch: object) =>
				branchStart.mockResolvedValue({
					branch: { name: "feat/x", node: "win", ...branch },
				});
			const holdReplies = () => {
				const replies: ((reply: object) => void)[] = [];
				branchStart.mockImplementation(
					() => new Promise((resolve) => replies.push(resolve)),
				);
				return replies;
			};
			const held = { branch: { name: "feat/x", start: "held" } };

			it("asks nothing for the asking session's node", () => {
				renderPreview(named);
				expect(picker()?.textContent).toBe("wsl");
				expect(band()).toBe("Starts intargetOn branch feat/x");
				expect(startButton().disabled).toBe(false);
				expect(branchStart).not.toHaveBeenCalled();
			});

			it.each([
				[{ start: "new" }, "On branch feat/x"],
				[
					{ start: "held" },
					"On branch feat/xStarts in the branch's existing worktree, which another session may be using",
				],
				[
					{ start: "default", ref: "origin/main" },
					"On a new branch off origin/main, the default branch",
				],
			])("checks the picked node and shows %j", async (branch, text) => {
				startsAs(branch);
				const onDecision = renderPreview(named);
				pick("win");
				expect(band()).toContain("Checking the branch on win…");
				expect(startButton().disabled).toBe(true);

				await waitFor(() => expect(band()).toBe(`Starts intarget${text}`));
				expect(
					Object.fromEntries(branchStart.mock.calls[0]?.[0] ?? []),
				).toEqual({ node: "win", cwd: clones.win, branch: "feat/x" });
				fireEvent.click(startButton());
				expect(decided(onDecision).startOn).toEqual({
					node: "win",
					cwd: clones.win,
				});
			});

			it("says why it can't start there, until another node is picked", async () => {
				branchStart.mockResolvedValue({ refused: "no such branch" });
				renderPreview(named);
				pick("win");
				expect((await view().findByRole("alert")).textContent).toBe(
					"Can't start on win: no such branch",
				);
				expect(startButton().disabled).toBe(true);

				pick("wsl");
				expect(band()).toBe("Starts intargetOn branch feat/x");
				expect(startButton().disabled).toBe(false);
			});

			it("asks again when the same node is picked again", async () => {
				branchStart.mockResolvedValue({ refused: "no such branch" });
				renderPreview(named);
				pick("win");
				await view().findByRole("alert");
				startsAs({ start: "new" });
				pick("win");
				expect(startButton().disabled).toBe(true);
				await waitFor(() => expect(startButton().disabled).toBe(false));
			});

			it("ignores a late reply for a node no longer picked", async () => {
				macLocation.mockReturnValue({ cwd: "/elsewhere/target" });
				const replies = holdReplies();
				renderPreview(named);
				openMenu();
				await waitFor(() =>
					expect(menuItem("mac").getAttribute("aria-disabled")).toBeNull(),
				);
				fireEvent.click(menuItem("mac"));
				pick("win");
				await waitFor(() => expect(replies).toHaveLength(2));

				await act(async () => replies[0]?.({ refused: "not on mac" }));
				expect(band()).toContain("Checking the branch on win…");
				expect(startButton().disabled).toBe(true);

				await act(async () => replies[1]?.(held));
				await waitFor(() => expect(band()).toContain("existing worktree"));
				expect(startButton().disabled).toBe(false);
			});

			it("ignores a late reply once the asking session's node is picked again", async () => {
				const replies = holdReplies();
				renderPreview(named);
				pick("win");
				await waitFor(() => expect(replies).toHaveLength(1));
				pick("wsl");
				await act(async () => replies[0]?.({ refused: "not on win" }));
				expect(band()).toBe("Starts intargetOn branch feat/x");
				expect(startButton().disabled).toBe(false);
			});

			it("keeps the check when Yolo changes", async () => {
				startsAs({ start: "new" });
				renderPreview(named);
				pick("win");
				await waitFor(() => expect(startButton().disabled).toBe(false));
				fireEvent.click(view().getByLabelText("Yolo"));
				expect(startButton().disabled).toBe(false);
				expect(branchStart).toHaveBeenCalledOnce();
			});

			it("checks a node kept from the last preview as it opens", async () => {
				startsAs({ start: "held" });
				renderPreview({
					...named,
					settings: {
						yolo: false,
						startOn: { node: "win", cwd: clones.win as string },
					},
				});
				expect(startButton().disabled).toBe(true);
				await waitFor(() => expect(band()).toContain("existing worktree"));
				expect(startButton().disabled).toBe(false);
			});

			it("shows a pinned node without checking it again", () => {
				renderPreview({
					...named,
					pin: "win",
					branch: { name: "feat/x", start: "new", node: "win" },
				});
				expect(picker()).toBeNull();
				expect(band()).toContain("On branch feat/x on win");
				expect(startButton().disabled).toBe(false);
				expect(branchStart).not.toHaveBeenCalled();
			});
		});

		it("sits between Reject and Start session, or above both on the phone", () => {
			renderPreview();
			const buttons = view()
				.getAllByRole("button")
				.map((b) => b.getAttribute("aria-label") ?? b.textContent)
				.filter((name) =>
					["Reject", "Start on node", "Start session"].includes(name ?? ""),
				);
			expect(buttons).toEqual(
				surface === "desktop pane"
					? ["Reject", "Start on node", "Start session"]
					: ["Start on node", "Reject", "Start session"],
			);
		});
	},
);
