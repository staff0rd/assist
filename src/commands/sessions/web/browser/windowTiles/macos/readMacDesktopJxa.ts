import { BROWSER_BUNDLE_PREFIXES } from "./browserProcess";
import { macWindowsJxa } from "./macWindowsJxa";

const MARKER_WAIT_MS = 1_500;

/** Prints a `MacDesktop`, waiting briefly for a window whose title has the marker. */
export const readMacDesktopJxa = (openedMarker = "") => `
${macWindowsJxa}
ObjC.bindFunction('responsibility_get_pid_responsible_for_pid', ['int', ['int']]);
ObjC.bindFunction('proc_pidpath', ['int', ['int', 'void *', 'unsigned int']]);

const browsers = ${JSON.stringify(BROWSER_BUNDLE_PREFIXES)};
const openedMarker = ${JSON.stringify(openedMarker)};

const appWithPid = (pid) => $.NSRunningApplication.runningApplicationWithProcessIdentifier(pid);

function pathOf(pid) {
	const buffer = $.NSMutableData.dataWithLength(4096);
	const length = $.proc_pidpath(pid, buffer.mutableBytes, 4096);
	const bytes = buffer.subdataWithRange($.NSMakeRange(0, Math.max(length, 0)));
	return ObjC.unwrap($.NSString.alloc.initWithDataEncoding(bytes, 4)) || '';
}

// macOS grants the permission to the program that started this chain of processes, not to osascript
function programToAllow() {
	const pid = $.responsibility_get_pid_responsible_for_pid($.NSProcessInfo.processInfo.processIdentifier);
	return { name: ObjC.unwrap(appWithPid(pid).localizedName) || '', path: pathOf(pid) };
}

function commandOf(pid) {
	const shell = Application.currentApplication();
	shell.includeStandardAdditions = true;
	try { return shell.doShellScript('/bin/ps -ww -o args= -p ' + pid); } catch { return ''; }
}

const rectOf = ({ origin, size }) => ({ x: origin.x, y: origin.y, width: size.width, height: size.height });

function detailsOf(element) {
	const value = (name) => ObjC.unwrap(attribute(element, name));
	return {
		title: value('AXTitle') || '',
		standard: value('AXSubrole') === 'AXStandardWindow',
		minimized: value('AXMinimized') === true,
		fullScreen: value('AXFullScreen') === true,
	};
}

function describeApp(pid, owner) {
	const bundleId = ObjC.unwrap(appWithPid(pid).bundleIdentifier) || '';
	const isBrowser = browsers.some((prefix) => bundleId.startsWith(prefix));
	const command = owner === 'project-switch' ? commandOf(pid) : undefined;
	return {
		bundleId,
		command,
		elements: isBrowser || command ? elementsById(pid) : new Map(),
	};
}

function readWindows() {
	const apps = new Map();
	return listWindows().map((w) => {
		const pid = w.kCGWindowOwnerPID;
		if (!apps.has(pid)) apps.set(pid, describeApp(pid, w.kCGWindowOwnerName));
		const { bundleId, command, elements } = apps.get(pid);
		const element = elements.get(w.kCGWindowNumber);
		return {
			id: w.kCGWindowNumber,
			pid,
			bundleId,
			command,
			onScreen: !!w.kCGWindowIsOnscreen,
			bounds: boundsOf(w),
			details: element && detailsOf(element),
		};
	});
}

function readDesktop() {
	const isOpened = ({ details }) => details && details.title.includes(openedMarker);
	let windowsFrontToBack = readWindows();
	const until = Date.now() + ${MARKER_WAIT_MS};
	while (Date.now() < until && openedMarker && !windowsFrontToBack.some(isOpened)) {
		delay(0.05);
		windowsFrontToBack = readWindows();
	}
	const screens = $.NSScreen.screens.js.map((screen) => ({
		frame: rectOf(screen.frame),
		visibleFrame: rectOf(screen.visibleFrame),
	}));
	return { trusted: true, screens, windowsFrontToBack };
}

JSON.stringify($.AXIsProcessTrusted() ? readDesktop() : { trusted: false, program: programToAllow() });
`;
