// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import type { SessionSocket } from "../useSessionSocket";
import { PhonePendingPreview } from "./PhonePendingPreview";

afterEach(cleanup);

it("opens a new session's switches with the kept settings and reports each change", () => {
	const keepNewSessionSettings = vi.fn();
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<PhonePendingPreview
				preview={{
					requestId: "r1",
					title: "New session",
					body: "Fix the thing",
					prNumber: null,
					kind: "new-session",
					newSession: {
						type: "bug",
						repo: "target",
						yolo: true,
						settings: { yolo: false, autoStart: true },
					},
				}}
				session={makeSessionInfo({ id: "s1" })}
				socket={{ keepNewSessionSettings } as unknown as SessionSocket}
				keyboardOpen={false}
			/>
		</ThemeProvider>,
	);
	const yolo = screen.getByLabelText<HTMLInputElement>("Yolo");
	expect(yolo.checked).toBe(false);
	expect(screen.getByLabelText<HTMLInputElement>("Auto start").checked).toBe(
		true,
	);

	fireEvent.click(yolo);

	expect(keepNewSessionSettings).toHaveBeenCalledExactlyOnceWith("s1", "r1", {
		yolo: true,
		autoStart: true,
	});
});
