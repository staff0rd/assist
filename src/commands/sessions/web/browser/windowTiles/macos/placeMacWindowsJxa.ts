import type { Placement } from "../types";
import { macWindowsJxa } from "./macWindowsJxa";

/** Prints a `PlacedWindow[]` for the moves and restores. */
export const placeMacWindowsJxa = ({ moves, restores }: Placement) => `
${macWindowsJxa}
const targets = ${JSON.stringify([
	...moves.map(({ hwnd, to }) => ({ hwnd, to })),
	...restores.map(({ hwnd, outer }) => ({ hwnd, to: outer })),
])};
const AX_POINT = 1;
const AX_SIZE = 2;

function setGeometry(element, name, type, value) {
	const struct = $.NSMutableData.dataWithLength(16);
	value.getValue(struct.mutableBytes);
	return $.AXUIElementSetAttributeValue(element, $(name), $.AXValueCreate(type, struct.mutableBytes)) === 0;
}

function place(element, { x, y, width, height }) {
	const resize = () => setGeometry(element, 'AXSize', AX_SIZE, $.NSValue.valueWithSize($.NSMakeSize(width, height)));
	const move = () => setGeometry(element, 'AXPosition', AX_POINT, $.NSValue.valueWithPoint($.NSMakePoint(x, y)));
	// a window is kept on the screen it is on, so it must fit before it moves and can be cut short until it has
	resize();
	return move() && resize();
}

const find = (hwnd) => listWindows().find((w) => String(w.kCGWindowNumber) === hwnd);

const placed = targets.map(({ hwnd, to }) => {
	const window = find(hwnd);
	const element = window && elementsById(window.kCGWindowOwnerPID).get(window.kCGWindowNumber);
	return { hwnd, to, ok: !!element && place(element, to) };
});
delay(0.15);
JSON.stringify(placed.map(({ hwnd, to, ok }) => {
	const window = find(hwnd);
	return { hwnd, ok, visibleFrame: window ? boundsOf(window) : to };
}));
`;
