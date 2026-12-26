import type { Placement } from "../types";
import { macWindowsJxa } from "./macWindowsJxa";

/** Prints a `PlacedWindow[]` for the moves, the restores and the closed window. */
export const placeMacWindowsJxa = ({ moves, restores, close }: Placement) => `
${macWindowsJxa}
const targets = ${JSON.stringify([
	...moves.map(({ hwnd, to }) => ({ hwnd, to })),
	...restores.map(({ hwnd, outer }) => ({ hwnd, to: outer })),
])};
const closing = ${JSON.stringify(close ?? null)};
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

function elementOf(hwnd) {
	const window = find(hwnd);
	return window && elementsById(window.kCGWindowOwnerPID).get(window.kCGWindowNumber);
}

// a closed window can stay listed for a while, and an app that is not answering seems to have no windows
function hasClosed(hwnd) {
	const window = find(hwnd);
	if (!window) return true;
	const open = elementsById(window.kCGWindowOwnerPID);
	return open.size > 0 && !open.has(window.kCGWindowNumber);
}

function close(hwnd) {
	const element = elementOf(hwnd);
	const button = element && attribute(element, 'AXCloseButton');
	if (!button) return false;
	$.AXUIElementSetMessagingTimeout(button, 1);
	$.AXUIElementPerformAction(button, $('AXPress'));
	for (let i = 0; i < 20 && !hasClosed(hwnd); i++) delay(0.05);
	return hasClosed(hwnd);
}

const placed = targets.map(({ hwnd, to }) => {
	const element = elementOf(hwnd);
	return { hwnd, to, ok: !!element && place(element, to) };
});
delay(0.15);
const reports = placed.map(({ hwnd, to, ok }) => {
	const window = find(hwnd);
	return { hwnd, ok, visibleFrame: window ? boundsOf(window) : to };
});
if (closing) reports.push({ hwnd: closing, ok: close(closing), visibleFrame: { x: 0, y: 0, width: 0, height: 0 } });
JSON.stringify(reports);
`;
