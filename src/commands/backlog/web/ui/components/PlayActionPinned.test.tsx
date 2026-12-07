// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LinkState } from "../../../../sessions/daemon/links/LinkStatus";
import { LiveSessionsContext } from "../../../../sessions/web/ui/useLiveSessionsContext";
import { NodeSelectionContext } from "../../../../sessions/web/ui/useNodeSelectionContext";
import { RepoSelectionContext } from "../../../../sessions/web/ui/useRepoSelectionContext";
import { SessionLaunchContext } from "../../../../sessions/web/ui/useSessionLaunchContext";
import { PlayAction } from "./PlayAction";

const clones: Record<string, string> = {
	"": "/home/u/ios",
	mac: "/Users/u/ios",
};

function renderPlay(
	launchAssist: () => void,
	{ pin, macState }: { pin?: string; macState?: LinkState },
) {
	const links = macState
		? [{ name: "mac", url: "ws://mac", state: macState }]
		: [];
	return render(
		<MemoryRouter>
			<LiveSessionsContext.Provider value={[]}>
				<NodeSelectionContext.Provider
					value={{
						nodes: { local: "wsl", links },
						names: ["wsl", ...links.map((l) => l.name)],
						visible: links.length > 0,
						selected: "wsl",
						select: () => {},
					}}
				>
					<RepoSelectionContext.Provider
						value={{
							repos: ["/home/u/ios"],
							selectedCwd: "/home/u/ios",
							worktreeCwd: "",
							setSelectedCwd: () => {},
							cloneOn: (_cwd, node) =>
								clones[node === "wsl" ? "" : (node ?? "")],
							originOf: () => "github.com/x/ios",
							pinOf: () => pin,
						}}
					>
						<SessionLaunchContext.Provider
							value={{
								launchAssist,
								launchAgentInStream: () => {},
								resumeSession: () => {},
								armUpdateReload: () => {},
								activateSession: () => {},
								sendInput: () => {},
							}}
						>
							<PlayAction itemId={775} origin="github.com/x/ios" />
						</SessionLaunchContext.Provider>
					</RepoSelectionContext.Provider>
				</NodeSelectionContext.Provider>
			</LiveSessionsContext.Provider>
		</MemoryRouter>,
	);
}

afterEach(cleanup);

describe("PlayAction pinned repo", () => {
	it("starts on the pinned node in its own clone", () => {
		const launchAssist = vi.fn();
		renderPlay(launchAssist, { pin: "mac", macState: "connected" });

		fireEvent.click(screen.getByRole("button", { name: "Build" }));

		expect(launchAssist).toHaveBeenCalledWith(
			["backlog", "run", "a775"],
			"/Users/u/ios",
			{ node: "mac" },
		);
	});

	it("disables Build with the reason when the pinned node is disconnected", () => {
		const launchAssist = vi.fn();
		renderPlay(launchAssist, { pin: "mac", macState: "disconnected" });

		const button = screen.getByRole("button", { name: "Build" });
		expect(button).toHaveProperty("disabled", true);
		expect(
			screen.getByLabelText(
				"mac unavailable: link disconnected. This repo only runs on mac.",
			),
		).toBeTruthy();
	});

	it("disables Build when the pinned node is not linked", () => {
		renderPlay(vi.fn(), { pin: "mac" });

		expect(
			screen.getByLabelText(
				"mac unavailable: not linked. This repo only runs on mac.",
			),
		).toBeTruthy();
	});

	it("starts locally when pinned to this machine", () => {
		const launchAssist = vi.fn();
		renderPlay(launchAssist, { pin: "wsl", macState: "connected" });

		fireEvent.click(screen.getByRole("button", { name: "Build" }));

		expect(launchAssist).toHaveBeenCalledWith(
			["backlog", "run", "a775"],
			"/home/u/ios",
		);
	});
});
