// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextPr } from "../../../../../next/types";
import { NodeSelectionContext } from "../../../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../../../useRepoSelectionContext";
import { SessionLaunchContext } from "../../../../useSessionLaunchContext";
import { NextReviewDialog } from "./NextReviewDialog";

afterEach(cleanup);

const pr: NextPr = {
	repo: "o/r",
	number: 7,
	title: "PR 7",
	author: "alice",
	createdAt: "2026-09-01T00:00:00Z",
	url: "https://github.com/o/r/pull/7",
	isDraft: false,
	requestedAt: "2026-09-01T00:00:00Z",
	reason: "requested",
	checks: "success",
};

const clones: Record<string, string> = {
	mac: "/Users/me/git/r",
	"wsl-work": "/home/me/git/r",
};

function renderDialog(selected: string) {
	const launchAssist = vi.fn();
	render(
		<NodeSelectionContext.Provider
			value={{
				nodes: { local: "mac", links: [] },
				names: ["mac", "wsl-work"],
				visible: true,
				selected,
				select: () => {},
			}}
		>
			<RepoSelectionContext.Provider
				value={{
					repos: [clones.mac],
					selectedCwd: clones["wsl-work"],
					selectedNode: "wsl-work",
					worktreeCwd: clones["wsl-work"],
					setSelectedCwd: () => {},
					cloneOn: (_cwd, node) => clones[node ?? "mac"],
					originOf: () => "github.com/o/r",
					pinOf: () => undefined,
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
					<NextReviewDialog
						review={{ pr, cwd: clones["wsl-work"] }}
						onClose={() => {}}
					/>
				</SessionLaunchContext.Provider>
			</RepoSelectionContext.Provider>
		</NodeSelectionContext.Provider>,
	);
	fireEvent.click(screen.getByText("Address Comments"));
	return launchAssist;
}

describe("NextReviewDialog", () => {
	it("launches on the local top nav node in its clone, not the repo pick's node", () => {
		expect(renderDialog("mac")).toHaveBeenCalledWith(
			["review-pr-comments", "7"],
			clones.mac,
			expect.objectContaining({ node: undefined }),
		);
	});

	it("launches on a linked top nav node in that node's clone", () => {
		expect(renderDialog("wsl-work")).toHaveBeenCalledWith(
			["review-pr-comments", "7"],
			clones["wsl-work"],
			expect.objectContaining({ node: "wsl-work" }),
		);
	});
});
