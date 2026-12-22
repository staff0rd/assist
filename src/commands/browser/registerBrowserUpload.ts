import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { MAX_UPLOAD_BYTES } from "../extension/browserLink/types";
import { withDoingOption } from "./withDoingOption";
import { withTargetOptions } from "./withTargetOptions";

export function registerBrowserUpload(command: Command): void {
	withDoingOption(
		withTargetOptions(
			command
				.command("upload <file> [ref]")
				.description(
					`Attach a file from disk (up to ${MAX_UPLOAD_BYTES / 1024 / 1024} MB) to the file input with this ref_N id, firing input and change events, then print the tab URL once the page settles. Without a ref, uses the page's only file input, even a hidden one that \`assist browser read\` does not list`,
				),
		),
	).action(lazyAction(() => import("./browserUpload"), "browserUpload"));
}
