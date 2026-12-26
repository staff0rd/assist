/** What the reading and the placing script share. */
export const macWindowsJxa = `
ObjC['import']('AppKit');
ObjC['import']('ApplicationServices');
ObjC.bindFunction('AXUIElementCreateApplication', ['id', ['int']]);
ObjC.bindFunction('AXUIElementSetMessagingTimeout', ['int', ['id', 'float']]);
ObjC.bindFunction('AXUIElementCopyAttributeValue', ['int', ['id', 'id', 'id *']]);
ObjC.bindFunction('AXUIElementSetAttributeValue', ['int', ['id', 'id', 'id']]);
ObjC.bindFunction('AXUIElementPerformAction', ['int', ['id', 'id']]);
ObjC.bindFunction('AXValueCreate', ['id', ['int', 'void *']]);
ObjC.bindFunction('_AXUIElementGetWindow', ['int', ['id', 'unsigned int *']]);

const ALL_WINDOWS_BUT_THE_DESKTOP = 16;

function listWindows() {
	const list = $.CGWindowListCopyWindowInfo(ALL_WINDOWS_BUT_THE_DESKTOP, 0);
	return ObjC.deepUnwrap(ObjC.castRefToObject(list))
		// macOS keeps a closed window for a while, with no opacity
		.filter((w) => w.kCGWindowLayer === 0 && w.kCGWindowAlpha > 0);
}

const boundsOf = ({ kCGWindowBounds: b }) => ({ x: b.X, y: b.Y, width: b.Width, height: b.Height });

function attribute(element, name) {
	const value = Ref();
	return $.AXUIElementCopyAttributeValue(element, $(name), value) === 0 ? value[0] : undefined;
}

function elementsById(pid) {
	const app = $.AXUIElementCreateApplication(pid);
	$.AXUIElementSetMessagingTimeout(app, 1);
	const elements = new Map();
	const windows = attribute(app, 'AXWindows');
	for (let i = 0; windows && i < windows.count; i++) {
		const element = windows.objectAtIndex(i);
		const id = Ref();
		if ($._AXUIElementGetWindow(element, id) === 0) elements.set(id[0], element);
	}
	return elements;
}
`;
