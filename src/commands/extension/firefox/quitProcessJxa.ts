/** Asks the one app with the process id in its argument to quit, as its Quit menu item does. */
export const quitProcessJxa = `
function run([pid]) {
	ObjC['import']('AppKit');
	const app = $.NSRunningApplication.runningApplicationWithProcessIdentifier(Number(pid));
	if (!app.isNil()) app.terminate;
}
`;
