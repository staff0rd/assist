// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { SdkShellChunk } from "../../../../../shared/SdkShellRow";
import { createDesignTheme } from "../../../designSystem/createDesignTheme";
import { InstallTerminal } from "./InstallTerminal";

afterEach(cleanup);

const line = (
	text: string,
	stream: SdkShellChunk["stream"] = "stdout",
): SdkShellChunk => ({ stream, text });

function terminal(lines: SdkShellChunk[], mode: "dark" | "light" = "dark") {
	return (
		<ThemeProvider theme={createDesignTheme(mode)}>
			<InstallTerminal
				label="Installing dependencies…"
				install={{ startedAt: Date.now(), lines }}
			/>
		</ThemeProvider>
	);
}

describe("InstallTerminal", () => {
	it.each(["dark", "light"] as const)(
		"uses the %s terminal theme with one colour for both streams",
		(mode) => {
			render(terminal([line("resolved"), line("keychain", "stderr")], mode));
			const output = screen.getByLabelText("Install output");
			const { tokens } = createDesignTheme(mode);
			const expected = document.createElement("span");
			expected.style.color = tokens.terminal.foreground ?? "";
			const { color, fontSize } = getComputedStyle(output);
			expect(color).toBe(expected.style.color);
			expect(fontSize).toBe(`${tokens.type.terminalFontSize}px`);
			expect(getComputedStyle(screen.getByText("keychain")).color).toBe(color);
			expect(output.textContent).toBe("resolved\nkeychain");
		},
	);

	it("follows new lines until scrolled up, and again once back at the bottom", () => {
		const { rerender } = render(terminal([line("one")]));
		const output = screen.getByLabelText("Install output");
		Object.defineProperty(output, "scrollHeight", { value: 500 });
		Object.defineProperty(output, "clientHeight", { value: 100 });
		rerender(terminal([line("one"), line("two")]));
		expect(output.scrollTop).toBe(500);

		fireEvent.scroll(output, { target: { scrollTop: 50 } });
		rerender(terminal([line("one"), line("two"), line("three")]));
		expect(output.scrollTop).toBe(50);

		fireEvent.scroll(output, { target: { scrollTop: 400 } });
		rerender(terminal([line("one"), line("two"), line("three"), line("four")]));
		expect(output.scrollTop).toBe(500);
	});
});
