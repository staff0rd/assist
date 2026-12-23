import { type Theme, ThemeProvider } from "@mui/material/styles";
import { type ReactNode, useCallback, useRef } from "react";

// why: a modal in document.body would stay on top of the page pushed over the one that opened it; inside its own layer it is hidden with that page and keeps any typed text
export function PhoneLayerModals({ children }: { children: ReactNode }) {
	const marker = useRef<HTMLSpanElement>(null);
	const theme = useCallback(
		(outer: Theme): Theme => ({
			...outer,
			components: {
				...outer.components,
				MuiModal: {
					...outer.components?.MuiModal,
					defaultProps: {
						...outer.components?.MuiModal?.defaultProps,
						container: () => marker.current?.parentElement ?? null,
					},
				},
			},
		}),
		[],
	);
	return (
		<>
			{/* why: refs attach child-first, so the layer's own ref is still empty when a modal that mounts open looks for its container; an earlier sibling's is not */}
			<span ref={marker} hidden />
			<ThemeProvider theme={theme}>{children}</ThemeProvider>
		</>
	);
}
