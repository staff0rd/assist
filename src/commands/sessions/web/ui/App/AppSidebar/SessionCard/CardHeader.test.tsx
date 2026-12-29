// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../test/mothers/makeSessionInfo";
import { CardHeader } from "./CardHeader";
import type { SessionInfo } from "../../../types";
import { DiffPanelsProvider } from "../../useDiffPanels";
import { StarredSessionsProvider } from "../../useStarredSessions";

afterEach(cleanup);

const session = makeSessionInfo({
	id: "1",
	name: "my session",
	commandType: "claude",
	status: "running",
});

function Stars({ children }: { children: ReactNode }) {
	return (
		<StarredSessionsProvider sessions={[]} setSessionStarred={() => {}}>
			<DiffPanelsProvider sessionIds={[]} onActivateSession={() => {}}>
				{children}
			</DiffPanelsProvider>
		</StarredSessionsProvider>
	);
}

describe("CardHeader title", () => {
	it("clamps the title to two lines with an ellipsis", () => {
		render(
			<CardHeader session={session} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		const style = getComputedStyle(screen.getByText("my session"));
		expect(style.getPropertyValue("-webkit-line-clamp")).toBe("2");
		expect(style.getPropertyValue("-webkit-box-orient")).toBe("vertical");
		expect(style.whiteSpace).not.toBe("nowrap");
		expect(style.overflow).toBe("hidden");
	});

	it("shares the row-1 container with the glyph and actions, spanning every column", () => {
		render(
			<CardHeader session={session} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		const title = screen.getByText("my session");
		const row = title.parentElement?.parentElement as HTMLElement;
		const rowStyle = getComputedStyle(row);
		expect(
			row.contains(
				screen.getByTitle("Dismiss session 1 (Shift skips confirmation)"),
			),
		).toBe(true);
		expect(rowStyle.gridColumn.replace(/\s/g, "")).toBe("1/-1");
		expect(rowStyle.display).toBe("flex");
		expect(getComputedStyle(title).minWidth).toBe("0px");
	});
});

describe("CardHeader first-line alignment", () => {
	const cases: [string, Partial<SessionInfo>, boolean, () => HTMLElement][] = [
		[
			"status glyph",
			{ status: "done" },
			false,
			() => screen.getByTitle("done"),
		],
		["running dot", {}, false, () => screen.getByTitle("running")],
		["loading spinner", {}, true, () => screen.getByRole("progressbar")],
		[
			"transfer glyph",
			{ transfer: { target: "mac-mini", queued: {} } },
			false,
			() => screen.getByTestId("transfer-glyph-queued"),
		],
	];

	it.each(cases)(
		"holds the %s on the title's first line",
		(_, overrides, loading, glyph) => {
			render(
				<CardHeader
					session={{ ...session, ...overrides }}
					loading={loading}
					onDismiss={() => {}}
				/>,
				{ wrapper: Stars },
			);

			const rail = screen.getByTestId("status-rail");
			const title = screen.getByText("my session");
			expect(rail.contains(glyph())).toBe(true);
			expect(rail.parentElement).toBe(title.parentElement);
			expect(
				getComputedStyle(rail.parentElement as HTMLElement).alignItems,
			).toBe("flex-start");
			expect(getComputedStyle(rail).height).toBe(
				getComputedStyle(title).lineHeight,
			);
		},
	);
});

describe("CardHeader loading", () => {
	it("replaces the status glyph with a spinner while starting", () => {
		const starting: SessionInfo = { ...session, cwd: "/home/me/repo" };
		render(<CardHeader session={starting} loading onDismiss={() => {}} />, {
			wrapper: Stars,
		});

		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByTitle("running")).toBeNull();
	});

	it("shows the status glyph and no spinner once loaded", () => {
		const loaded: SessionInfo = { ...session, cwd: "/home/me/repo" };
		render(
			<CardHeader session={loaded} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		expect(screen.queryByRole("progressbar")).toBeNull();
		expect(screen.getByTitle("running")).toBeTruthy();
	});

	it("keeps the spinner for an assist session until its activity resolves", () => {
		const pending: SessionInfo = {
			...session,
			commandType: "assist",
			assistArgs: ["next-backlog-item"],
			cwd: "/home/me/repo",
		};
		render(
			<CardHeader session={pending} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByTitle("running")).toBeNull();
	});

	it("leaves the awaiting-activity spinner bare, with no busy caption", () => {
		const pending: SessionInfo = {
			...session,
			commandType: "assist",
			assistArgs: ["next-backlog-item"],
			cwd: "/home/me/repo",
		};
		render(
			<CardHeader session={pending} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByText("Starting…")).toBeNull();
		expect(screen.queryByText("Closing…")).toBeNull();
	});

	it("shows the glyph once an assist session's activity arrives", () => {
		const resolved: SessionInfo = {
			...session,
			commandType: "assist",
			assistArgs: ["next-backlog-item"],
			cwd: "/home/me/repo",
			activity: { kind: "command", startedAt: 0 },
		};
		render(
			<CardHeader session={resolved} loading={false} onDismiss={() => {}} />,
			{ wrapper: Stars },
		);

		expect(screen.queryByRole("progressbar")).toBeNull();
		expect(screen.getByTitle("running")).toBeTruthy();
	});

	it("does not hang the spinner on a finished assist session with no activity", () => {
		const done: SessionInfo = {
			...session,
			commandType: "assist",
			assistArgs: ["draft"],
			cwd: "/home/me/repo",
			status: "done",
		};
		render(<CardHeader session={done} loading={false} onDismiss={() => {}} />, {
			wrapper: Stars,
		});

		expect(screen.queryByRole("progressbar")).toBeNull();
		expect(screen.getByTitle("done")).toBeTruthy();
	});
});

describe("CardHeader verify ring", () => {
	function renderSession(overrides: Partial<SessionInfo>, loading = false) {
		return render(
			<CardHeader
				session={{ ...session, cwd: "/home/me/repo", ...overrides }}
				loading={loading}
				onDismiss={() => {}}
			/>,
			{ wrapper: Stars },
		);
	}

	it("rings the running dot while the session is verifying", () => {
		const { container } = renderSession({ verifying: true });

		expect(screen.getByTitle("verifying")).toBeTruthy();
		expect(container.querySelector(".verify-ring")).toBeTruthy();
	});

	it("draws the ring concentric with the dot it surrounds", () => {
		const { container } = renderSession({ verifying: true });

		const dot = container.querySelector("circle:not(.verify-ring)");
		const ring = container.querySelector(".verify-ring");

		expect(ring?.getAttribute("cx")).toBe(dot?.getAttribute("cx"));
		expect(ring?.getAttribute("cy")).toBe(dot?.getAttribute("cy"));
	});

	it("reverts to the plain dot once verify finishes", () => {
		const { container } = renderSession({ verifying: false });

		expect(screen.queryByTitle("verifying")).toBeNull();
		expect(screen.getByTitle("running")).toBeTruthy();
		expect(container.querySelector(".verify-ring")).toBeNull();
	});

	it("leaves the waiting glyph in place for a session awaiting a pr preview", () => {
		renderSession({
			verifying: true,
			pendingPrPreview: {
				requestId: "r1",
				title: "t",
				body: "b",
				prNumber: null,
			},
		});

		expect(screen.queryByTitle("verifying")).toBeNull();
		expect(screen.getByTitle("waiting").textContent).toBe("◆");
	});

	it("yields to the starting spinner", () => {
		renderSession({ verifying: true }, true);

		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByTitle("verifying")).toBeNull();
	});
});

describe("CardHeader busy caption", () => {
	function renderBusy(overrides: Partial<SessionInfo> = {}) {
		render(
			<CardHeader
				session={{ ...session, cwd: "/home/me/repo", ...overrides }}
				loading
				onDismiss={() => {}}
			/>,
			{ wrapper: Stars },
		);
	}

	it("says Starting beside the single spinner for a booting session", () => {
		renderBusy();

		expect(screen.getAllByRole("progressbar").length).toBe(1);
		expect(screen.getByText("Starting…")).toBeTruthy();
		expect(screen.queryByText("Closing…")).toBeNull();
	});

	it("says Closing while the worktree is being torn down", () => {
		renderBusy({ closing: true });

		expect(screen.getAllByRole("progressbar").length).toBe(1);
		expect(screen.getByText("Closing…")).toBeTruthy();
		expect(screen.queryByText("Starting…")).toBeNull();
	});
});

describe("CardHeader status glyph", () => {
	const busy: SessionInfo = { ...session, cwd: "/home/me/repo", usedPct: 42 };

	beforeEach(() => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => ({
				json: async () => ({ new: ["a.ts"], modified: [], deleted: [] }),
			})),
		);
	});

	afterEach(() => vi.unstubAllGlobals());

	function renderHeader(loading = false) {
		render(
			<MemoryRouter>
				<CardHeader session={busy} loading={loading} onDismiss={() => {}} />
			</MemoryRouter>,
			{ wrapper: Stars },
		);
	}

	it("keeps the status wordless, leaving the name to the top bar", () => {
		renderHeader();

		expect(screen.queryByText("● running")).toBeNull();
		expect(screen.getByTitle("running")).toBeTruthy();
	});

	it("leaves context and counts to the body", () => {
		renderHeader();

		expect(screen.queryByText("42%")).toBeNull();
		expect(fetch).not.toHaveBeenCalled();
	});

	it("orders the row glyph, then title, then actions", () => {
		renderHeader();

		const glyph = screen.getByTitle("running");
		const title = screen.getByText("my session");
		const dismiss = screen.getByTitle(
			"Dismiss session 1 (Shift skips confirmation)",
		);
		const follows = (from: Node, to: Node) =>
			Boolean(
				from.compareDocumentPosition(to) & Node.DOCUMENT_POSITION_FOLLOWING,
			);

		expect(follows(glyph, title)).toBe(true);
		expect(follows(title, dismiss)).toBe(true);
	});

	it("holds the status back while the card is still starting", () => {
		renderHeader(true);

		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByTitle("running")).toBeNull();
		expect(fetch).not.toHaveBeenCalled();
	});
});
