import type { Desktop, Rect } from "../types";
import type { MacDesktop } from "./MacDesktop";
import { toWindow } from "./toWindow";

type ReadDesktop = Extract<MacDesktop, { trusted: true }>;

export function toDesktop(
	{ screens, windowsFrontToBack }: ReadDesktop,
	openedMarker = "",
): Desktop {
	const [primary] = screens;
	const fromTop = (rect: Rect): Rect => ({
		...rect,
		y: primary.frame.height - rect.y - rect.height,
	});
	const frames = screens.map(({ frame }) => fromTop(frame));
	const opened =
		openedMarker &&
		windowsFrontToBack.find(({ details }) =>
			details?.title.includes(openedMarker),
		);
	return {
		monitors: screens.map(({ visibleFrame }, index) => ({
			primary: index === 0,
			workArea: fromTop(visibleFrame),
		})),
		windowsFrontToBack: windowsFrontToBack.map((window) =>
			toWindow(window, frames),
		),
		openedHwnd: opened ? String(opened.id) : null,
	};
}
