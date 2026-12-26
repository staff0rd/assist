import { createWindowTiler } from "../createWindowTiler";
import { endedOwners } from "../endedOwners";
import { trackedFile } from "../trackedFile";
import { macWindows } from "./macWindows";

export const macTiler = createWindowTiler({
	...macWindows(),
	endedOwners,
	tracked: trackedFile,
});
