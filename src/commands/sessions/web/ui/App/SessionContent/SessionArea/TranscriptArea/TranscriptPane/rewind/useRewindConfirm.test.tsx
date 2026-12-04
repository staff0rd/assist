// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDesignTheme } from "../../../../../../designSystem/createDesignTheme";
import type { TranscriptMessage } from "../../../../../../types";
import { TranscriptPane } from "../../TranscriptPane";
import type { OnRewind } from "./useRewindConfirm";

afterEach(cleanup);

const DELETE = "Delete message and everything after it";

const messages: TranscriptMessage[] = [
	{ role: "user", text: "first", uuid: "u1" },
	{ role: "assistant", text: "one" },
	{ role: "tool", tool: "Read", target: "a.ts" },
	{ role: "user", text: "second", uuid: "u2", rewindTo: "r1" },
	{ role: "assistant", text: "two" },
	{ role: "user", text: "third", uuid: "u3", rewindTo: "r2" },
];

const accepts = () => vi.fn<OnRewind>(async () => ({ ok: true }));

function renderPane(onRewind: OnRewind | null = accepts(), rows = messages) {
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<TranscriptPane
				messages={rows}
				loading={false}
				term=""
				onRewind={onRewind ?? undefined}
			/>
		</ThemeProvider>,
	);
	return onRewind;
}

const deleteButtons = () => screen.queryAllByRole("button", { name: DELETE });
const rowOf = (button: HTMLElement) =>
	button.closest("div")?.parentElement?.textContent;

describe("transcript rewind button", () => {
	it("shows on sent user rows after the first only", () => {
		renderPane();
		expect(deleteButtons().map(rowOf)).toEqual([
			expect.stringContaining("second"),
			expect.stringContaining("third"),
		]);
	});

	it("shows on no row when the session cannot rewind", () => {
		renderPane(null);
		expect(deleteButtons()).toHaveLength(0);
	});

	it("skips user rows without a rewind point", () => {
		renderPane(vi.fn(), [
			{ role: "user", text: "first", uuid: "u1" },
			{ role: "user", text: "second", uuid: "u2" },
		]);
		expect(deleteButtons()).toHaveLength(0);
	});

	it("confirms inline, counting the rows that go, and Esc cancels", () => {
		const onRewind = renderPane();
		fireEvent.click(deleteButtons()[0]);
		expect(
			screen.getByText(
				"Delete this message and the 2 rows after it? Claude won't see them again.",
			),
		).toBeTruthy();
		fireEvent.keyDown(document, { key: "Escape" });
		expect(screen.queryByRole("group", { name: "Confirm delete" })).toBeNull();
		expect(onRewind).not.toHaveBeenCalled();
	});

	it("Cancel dismisses without rewinding", () => {
		const onRewind = renderPane();
		fireEvent.click(deleteButtons()[1]);
		expect(
			screen.getByText("Delete this message? Claude won't see it again."),
		).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(screen.queryByRole("group", { name: "Confirm delete" })).toBeNull();
		expect(onRewind).not.toHaveBeenCalled();
	});

	it("rewinds to the message's rewind point on Delete", async () => {
		const onRewind = renderPane();
		fireEvent.click(deleteButtons()[0]);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		expect(onRewind).toHaveBeenCalledWith("r1");
		await waitFor(() =>
			expect(
				screen.queryByRole("group", { name: "Confirm delete" }),
			).toBeNull(),
		);
	});

	it("closes the strip and shows the reason in an error toast when the rewind fails", async () => {
		renderPane(vi.fn(async () => ({ ok: false, reason: "fork failed" })));
		fireEvent.click(deleteButtons()[0]);
		fireEvent.click(screen.getByRole("button", { name: "Delete" }));
		expect(
			await screen.findByText("Couldn't delete the message: fork failed"),
		).toBeTruthy();
		expect(screen.queryByRole("group", { name: "Confirm delete" })).toBeNull();
		expect(deleteButtons().length).toBeGreaterThan(0);
	});
});
