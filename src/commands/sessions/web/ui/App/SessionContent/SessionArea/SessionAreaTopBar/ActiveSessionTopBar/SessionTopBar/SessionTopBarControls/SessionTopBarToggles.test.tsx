// @vitest-environment jsdom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../../../test/mothers/makeSessionInfo";
import { renderWithTheme } from "../../../../../../../../../../../test/renderWithTheme";
import { createDesignTheme } from "../../../../../../../designSystem/createDesignTheme";
import type { SessionInfo } from "../../../../../../../types";
import { controlsBoxSx } from "./controlsBoxSx";
import { SessionTopBarToggles } from "./SessionTopBarToggles";
import { outerWidth } from "./useBalancedWrapWidth/outerWidth";

afterEach(cleanup);

const theme = createDesignTheme("light");
const rowGap = Number.parseFloat(
	theme.spacing(controlsBoxSx(false, undefined).gap),
);

function renderToggles(session: Partial<SessionInfo>) {
	renderWithTheme(
		<SessionTopBarToggles
			session={makeSessionInfo({ commandType: "assist", ...session })}
			onSetAutoApprove={vi.fn()}
			onSetAutoAdvance={vi.fn()}
			onSetYolo={vi.fn()}
		/>,
	);
}

function toggle(label: string) {
	const root = screen.getByText(label).closest("label");
	if (!root) throw new Error(`no toggle labelled ${label}`);
	const style = getComputedStyle(root);
	return {
		root,
		left: Number.parseFloat(style.marginLeft),
		right: Number.parseFloat(style.marginRight),
		labelGap: style.gap,
	};
}

const draft: Partial<SessionInfo> = { assistArgs: ["draft"] };
const backlogRun: Partial<SessionInfo> = {
	activity: { kind: "backlog", startedAt: 0, phase: 1, totalPhases: 3 },
};

describe("SessionTopBarToggles", () => {
	it.each([
		["Auto start", draft],
		["Continue", backlogRun],
	])(
		"spaces %s and Yolo further apart than a switch and its label",
		(label, session) => {
			renderToggles(session);
			const first = toggle(label);
			const yolo = toggle("Yolo");

			expect(first.right + rowGap + yolo.left).toBe(24);
			expect(rowGap + first.left).toBe(16);
			expect(yolo.right + rowGap).toBe(16);
			expect(first.labelGap).toBe("8px");
			expect(yolo.labelGap).toBe("8px");
		},
	);

	it("counts the spacing in the width used to balance wrapped rows", () => {
		renderToggles(draft);
		expect(outerWidth(toggle("Yolo").root)).toBe(16);
	});
});
