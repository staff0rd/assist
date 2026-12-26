const WATCH_MS = 3_000;

/**
 * Prints `ready`, waits for a Firefox to become the active app, then makes the
 * app that was active before it active again. AppKit's own activate calls are
 * refused from a background process, so this uses the window server's call,
 * whose 0x400 option leaves the app's other windows where they are.
 */
export const handBackFocusJxa = `
ObjC['import']('AppKit');
ObjC.bindFunction('dlopen', ['void *', ['char *', 'int']]);
$.dlopen('/System/Library/PrivateFrameworks/SkyLight.framework/SkyLight', 2);
ObjC.bindFunction('GetProcessForPID', ['int', ['int', 'void *']]);
ObjC.bindFunction('_SLPSSetFrontProcessWithOptions', ['int', ['void *', 'unsigned int', 'unsigned int']]);

function activeApp() {
	$.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(0.01));
	return $.NSWorkspace.sharedWorkspace.frontmostApplication;
}

function print(line) {
	$.NSFileHandle.fileHandleWithStandardOutput.writeData($(line + '\\n').dataUsingEncoding(4));
}

const before = activeApp().processIdentifier;
print('ready');
const until = Date.now() + ${WATCH_MS};
while (Date.now() < until) {
	const now = activeApp();
	if (now.processIdentifier === before) continue;
	if (String(now.bundleIdentifier.js).startsWith('org.mozilla.')) {
		const serial = $.NSMutableData.dataWithLength(8);
		$.GetProcessForPID(before, serial.mutableBytes);
		$._SLPSSetFrontProcessWithOptions(serial.mutableBytes, 0, 0x400);
	}
	break;
}
`;
