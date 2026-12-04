// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../../../../../test/mothers/makeSessionInfo";
import { WrapUpContext } from "../../../../../../../wrapUp/useWrapUpContext";
import { GroupWrapUpButton } from "./GroupWrapUpButton";
import { GroupWrapUpTally } from "./GroupWrapUpTally";

afterEach(cleanup);

const sessions = [
	makeSessionInfo({ id: "a", status: "waiting" }),
	makeSessionInfo({ id: "b", status: "running" }),
	makeSessionInfo({ id: "r", commandType: "run", status: "running" }),
];

function renderButton(start = vi.fn()) {
	render(
		<WrapUpContext.Provider
			value={{ runs: {}, start, end: vi.fn(), offlineNodes: new Set() }}
		>
			<GroupWrapUpButton groupKey="g" label="apm" sessions={sessions} />
		</WrapUpContext.Provider>,
	);
	return start;
}

describe("GroupWrapUpButton", () => {
	it("confirms with an expectations note and wraps up only agent sessions", () => {
		const start = renderButton();

		fireEvent.click(screen.getByLabelText("Wrap up all sessions in apm"));
		expect(screen.getByText(/1 running session gets it/)).toBeTruthy();
		fireEvent.change(screen.getByLabelText("Expectations (optional)"), {
			target: { value: " no PRs " },
		});
		fireEvent.click(screen.getByRole("button", { name: "Wrap up 2" }));

		expect(start).toHaveBeenCalledWith("g", ["a", "b"], "no PRs");
	});

	it("skips the dialog on shift-click", () => {
		const start = renderButton();

		fireEvent.click(screen.getByLabelText("Wrap up all sessions in apm"), {
			shiftKey: true,
		});

		expect(screen.queryByRole("dialog")).toBeNull();
		expect(start).toHaveBeenCalledWith("g", ["a", "b"], "");
	});
});

describe("GroupWrapUpTally", () => {
	it("counts closed, leftover and wrapping-up participants", () => {
		const live = [
			makeSessionInfo({ id: "a", leftovers: ["commit retro.md"] }),
			makeSessionInfo({ id: "b", wrapUp: "queued" }),
		];
		render(
			<WrapUpContext.Provider
				value={{
					runs: { g: { ids: ["a", "b", "c", "d"], startedAt: 0 } },
					start: vi.fn(),
					end: vi.fn(),
					offlineNodes: new Set(),
				}}
			>
				<GroupWrapUpTally groupKey="g" sessions={live} />
			</WrapUpContext.Provider>,
		);

		expect(screen.getByTestId("wrap-up-tally").textContent).toBe(
			"2 closed · 1 leftover · 1 wrapping up",
		);
	});

	it("ends the run once nothing is left to report", () => {
		const end = vi.fn();
		render(
			<WrapUpContext.Provider
				value={{
					runs: { g: { ids: ["a"], startedAt: 0 } },
					start: vi.fn(),
					end,
					offlineNodes: new Set(),
				}}
			>
				<GroupWrapUpTally groupKey="g" sessions={[]} />
			</WrapUpContext.Provider>,
		);

		expect(screen.queryByTestId("wrap-up-tally")).toBeNull();
		expect(end).toHaveBeenCalledWith("g");
	});
});
