// @vitest-environment jsdom
import {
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
import {
	type KeepNewSessionSettings,
	KeepNewSessionSettingsContext,
} from "../../useKeepNewSessionSettings";
import { NodeSelectionContext } from "../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../useRepoSelectionContext";
import { PrPreviewPane } from "./PrPreviewSlideInPane/PrPreviewPane";

const all = ["claude", "codex", "pi"];
const available = (kinds: string[]) =>
	Object.fromEntries(
		all.map((kind) => [kind, { available: kinds.includes(kind) }]),
	);
const byNode: Record<string, Record<string, string[]>> = {
	wsl: { bug: ["claude", "codex"], draft: ["claude"], session: all },
	win: { bug: ["claude", "pi"] },
};

beforeEach(() => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async (input: string) => {
			const url = new URL(input, "http://localhost");
			if (url.pathname !== "/api/harness") return Response.json({});
			const types = byNode[url.searchParams.get("node") ?? "wsl"] ?? {};
			return Response.json({
				features: Object.fromEntries(
					Object.entries(types).map(([id, kinds]) => [id, available(kinds)]),
				),
			});
		}),
	);
});

afterEach(() => {
	cleanup();
	localStorage.clear();
	vi.unstubAllGlobals();
});

describe.each(["desktop pane", "phone card", "phone sheet"])(
	"the harness picker on a new session's %s",
	(surface) => {
		function renderPane(
			details: Partial<NewSessionDetails>,
			linked = true,
			keep: KeepNewSessionSettings = () => {},
		) {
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
			const names = linked ? ["wsl", "win"] : ["wsl"];
			renderWithTheme(
				<NodeSelectionContext.Provider
					value={{
						nodes: {
							local: "wsl",
							links: linked
								? [{ name: "win", state: "connected", url: "http://win:3100" }]
								: [],
						},
						names,
						visible: linked,
						selected: "wsl",
						select: () => {},
					}}
				>
					<RepoSelectionContext.Provider
						value={{
							repos: ["/git/target"],
							selectedCwd: "/git/target",
							selectedNode: "wsl",
							worktreeCwd: "/git/target",
							setSelectedCwd: () => {},
							cloneOn: (_, node) =>
								node === "win" ? "C:/target" : "/git/target",
							originOf: () => "github.com/me/target",
							pinOf: () => undefined,
						}}
					>
						<KeepNewSessionSettingsContext.Provider value={keep}>
							{surface === "desktop pane" ? (
								<PrPreviewPane
									preview={preview}
									sessionId="s1"
									cwd="/git/target"
									onDecision={onDecision}
								/>
							) : (
								<PhoneSessionPreview
									preview={preview}
									session={makeSessionInfo({ id: "s1", cwd: "/git/target" })}
									keyboardOpen={false}
									sendInput={vi.fn()}
									onDecision={onDecision}
								/>
							)}
						</KeepNewSessionSettingsContext.Provider>
					</RepoSelectionContext.Provider>
				</NodeSelectionContext.Provider>,
				{ mode: "dark" },
			);
			if (surface === "phone sheet")
				fireEvent.click(screen.getByRole("button", { name: "Read prompt" }));
			return (button = "Start session") => {
				fireEvent.click(view().getByRole("button", { name: button }));
				return onDecision.mock.calls[0]?.[1].newSession;
			};
		}

		const view = () =>
			surface === "desktop pane"
				? within(document.body)
				: within(
						screen.getByTestId(
							surface === "phone card"
								? "phone-preview-card"
								: "phone-review-sheet",
						),
					);
		const picker = () => view().findByRole("button", { name: /^Harness: / });
		const noPicker = () => view().queryByRole("button", { name: /^Harness: / });
		const listed = () =>
			screen.getAllByRole("menuitemradio").map((item) => item.textContent);
		const pickHarness = async (name: string) => {
			fireEvent.click(await picker());
			fireEvent.click(screen.getByRole("menuitemradio", { name }));
		};
		const pickNode = (name: string) => {
			fireEvent.click(view().getByRole("button", { name: "Start on node" }));
			fireEvent.click(
				screen
					.getAllByRole("menuitem")
					.find((item) => item.textContent?.startsWith(name)) as HTMLElement,
			);
		};
		const fallback = async () =>
			(await view().findByRole("status")).textContent;
		const noFallback = () => view().queryByRole("status");
		const asked = () =>
			vi
				.mocked(fetch)
				.mock.calls.filter(([url]) => String(url).includes("/api/harness"));

		it.each([true, false])(
			"opens on the harness that would start, with other nodes: %s",
			async (linked) => {
				const start = renderPane({ harness: "codex" }, linked);
				expect((await picker()).textContent).toBe("Codex");
				expect(start().harness).toBe("codex");
			},
		);

		it("starts on the picked harness, keeping the other settings", async () => {
			const start = renderPane({ harness: "codex" });
			fireEvent.click(view().getByLabelText("Yolo"));
			fireEvent.click(await picker());
			expect(listed()).toEqual(["Claude", "Codex"]);
			fireEvent.click(screen.getByRole("menuitemradio", { name: "Claude" }));
			expect((await picker()).textContent).toBe("Claude");
			expect(start()).toEqual({
				yolo: true,
				autoStart: false,
				harness: "claude",
			});
		});

		it("lists what the picked node can run, and starts what it shows", async () => {
			const start = renderPane({ harness: "codex" });
			await picker();
			pickNode("win");
			await waitFor(async () =>
				expect((await picker()).textContent).toBe("Claude"),
			);
			fireEvent.click(await picker());
			expect(listed()).toEqual(["Claude", "pi"]);
			fireEvent.click(screen.getByRole("menuitemradio", { name: "Claude" }));
			await picker();
			expect(start()).toMatchObject({
				harness: "claude",
				startOn: { node: "win" },
			});
		});

		it("uses the session type's own requirements", async () => {
			renderPane({ type: "prompt", harness: "pi" });
			fireEvent.click(await picker());
			expect(listed()).toEqual(["Claude", "Codex", "pi"]);
		});

		it("is hidden when only one harness can run the session type", async () => {
			const start = renderPane({ type: "draft", harness: "claude" });
			await waitFor(() => expect(asked()).toHaveLength(1));
			await new Promise((resolve) => setTimeout(resolve));
			expect(noPicker()).toBeNull();
			expect(start().harness).toBe("claude");
		});

		it("is hidden, and names no harness, when the preview carries none", async () => {
			const start = renderPane({});
			await new Promise((resolve) => setTimeout(resolve));
			expect(noPicker()).toBeNull();
			expect(asked()).toHaveLength(0);
			expect(start()).not.toHaveProperty("harness");
		});

		describe("when the node lacks the wanted harness", () => {
			const onWin =
				"Codex isn't available on win. This session will use Claude.";

			it.each([
				["planned", "codex", undefined],
				["picked", "claude", "Codex"],
			] as const)(
				"names the %s one and starts the one it says",
				async (_, harness, pick) => {
					const start = renderPane({ harness });
					await picker();
					expect(noFallback()).toBeNull();
					if (pick) await pickHarness(pick);
					pickNode("win");
					expect(await fallback()).toBe(onWin);
					expect((await picker()).textContent).toBe("Claude");
					expect(start()).toMatchObject({
						harness: "claude",
						startOn: { node: "win" },
					});
				},
			);

			it("restores the pick on a node that has it", async () => {
				const start = renderPane({ harness: "claude" });
				await pickHarness("Codex");
				pickNode("win");
				await fallback();
				pickNode("wsl");
				expect(noFallback()).toBeNull();
				expect((await picker()).textContent).toBe("Codex");
				expect(start().harness).toBe("codex");
			});

			it("drops the message once an available harness is picked", async () => {
				const start = renderPane({ harness: "codex" });
				await picker();
				pickNode("win");
				await fallback();
				await pickHarness("pi");
				expect(noFallback()).toBeNull();
				expect(start().harness).toBe("pi");
			});

			it("says so with one harness and one node, where there is no picker", async () => {
				const start = renderPane({ type: "draft", harness: "codex" }, false);
				expect(await fallback()).toBe(
					"Codex isn't available on wsl. This session will use Claude.",
				);
				expect(noPicker()).toBeNull();
				expect(start().harness).toBe("claude");
			});

			it("keeps the pick, not its replacement, on a rejection", async () => {
				const decide = renderPane({ harness: "claude" });
				await pickHarness("Codex");
				pickNode("win");
				await fallback();
				expect(decide("Reject")).toMatchObject({
					harness: "codex",
					startOn: { node: "win" },
				});
			});
		});

		it("opens on the harness kept from the last preview", async () => {
			const start = renderPane({
				harness: "claude",
				settings: { yolo: false, harness: "codex" },
			});
			expect((await picker()).textContent).toBe("Codex");
			expect(start().harness).toBe("codex");
		});

		it("hands each pick to the daemon to keep for a revision", async () => {
			const keep = vi.fn();
			renderPane({ harness: "claude" }, true, keep);
			await pickHarness("Codex");
			expect(keep).toHaveBeenLastCalledWith(
				"s1",
				"r1",
				expect.objectContaining({ harness: "codex" }),
			);
		});

		it("sits beside the node picker, above the buttons on the phone", async () => {
			renderPane({ harness: "codex" });
			await picker();
			const order = ["Harness: Codex", "Start on node"];
			const shown = ["Reject", ...order, "Start session"];
			expect(
				view()
					.getAllByRole("button")
					.map((b) => b.getAttribute("aria-label") ?? b.textContent ?? "")
					.filter((name) => shown.includes(name)),
			).toEqual(
				surface === "desktop pane"
					? shown
					: [...order, "Reject", "Start session"],
			);
		});
	},
);
