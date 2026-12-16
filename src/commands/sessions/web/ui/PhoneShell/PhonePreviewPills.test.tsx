// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import type { PrPreview, PreviewKind } from "../../../shared/SessionInfoBase";
import { useSessionPreviewTabs } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import { PhonePreviewPills } from "./PhonePreviewPills";

afterEach(cleanup);

function preview(requestId: string, kind: PreviewKind): PrPreview {
	return {
		requestId,
		title: `${requestId} title`,
		body: "",
		prNumber: null,
		kind,
	};
}

let sessionCount = 0;

function Harness({
	previews,
	sessionId,
	onClose,
}: {
	previews: PrPreview[];
	sessionId: string;
	onClose: (requestId: string) => void;
}) {
	const tabbed = useSessionPreviewTabs(
		makeSessionInfo({ id: sessionId, openPreviews: previews }),
	);
	return (
		<>
			{tabbed.tabs && <PhonePreviewPills {...tabbed.tabs} onClose={onClose} />}
			<div data-testid="selected">{tabbed.preview?.requestId}</div>
		</>
	);
}

function renderPills(...previews: PrPreview[]) {
	sessionCount += 1;
	const sessionId = `phone-pills-${sessionCount}`;
	const onClose = vi.fn();
	const theme = createDesignTheme("dark", "touch");
	const view = (list: PrPreview[]) => (
		<ThemeProvider theme={theme}>
			<Harness previews={list} sessionId={sessionId} onClose={onClose} />
		</ThemeProvider>
	);
	const { rerender } = render(view(previews));
	return { onClose, rerender: (...list: PrPreview[]) => rerender(view(list)) };
}

const pillNames = () =>
	screen.getAllByRole("tab").map((tab) => tab.textContent ?? "");

const selected = () => screen.getByTestId("selected").textContent;

describe("PhonePreviewPills", () => {
	it("shows the open count and every preview newest first", () => {
		renderPills(preview("q", "question"), preview("b", "backlog-item"));
		expect(screen.getByText("2 open")).toBeTruthy();
		expect(pillNames()[0]).toContain("q title");
		expect(pillNames()[1]).toContain("b title");
		expect(selected()).toBe("q");
	});

	it("selects a pill when tapped", () => {
		renderPills(preview("q", "question"), preview("b", "backlog-item"));
		fireEvent.click(screen.getByRole("tab", { name: /b title/ }));
		expect(selected()).toBe("b");
		expect(
			screen
				.getByRole("tab", { name: /b title/ })
				.getAttribute("aria-selected"),
		).toBe("true");
	});

	it("keeps the selection when a new preview opens, marking it unseen", () => {
		const { rerender } = renderPills(preview("new-b", "backlog-item"));
		rerender(preview("new-q", "question"), preview("new-b", "backlog-item"));
		expect(selected()).toBe("new-b");
		expect(screen.getByLabelText("Unseen")).toBeTruthy();
	});

	it("selects the newest remaining pill when the selected one is decided", () => {
		const { rerender } = renderPills(
			preview("c", "check"),
			preview("q", "question"),
			preview("b", "backlog-item"),
		);
		fireEvent.click(screen.getByRole("tab", { name: /q title/ }));
		rerender(preview("c", "check"), preview("b", "backlog-item"));
		expect(selected()).toBe("c");
		expect(screen.getByText("2 open")).toBeTruthy();
	});

	it("closes a show with its × and gives decisions none", () => {
		const { onClose } = renderPills(
			preview("s", "show"),
			preview("b", "backlog-item"),
		);
		expect(screen.queryByRole("button", { name: "Close b title" })).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Close s title" }));
		expect(onClose).toHaveBeenCalledWith("s");
		expect(selected()).toBe("s");
	});
});
