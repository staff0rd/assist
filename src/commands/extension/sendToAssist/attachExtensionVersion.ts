import { isNewerBuild } from "../isNewerBuild";
import { extensionRuntime } from "./extensionRuntime";
import { fetchLatestExtension } from "./fetchLatestExtension";

function manifestVersion(): string | undefined {
	try {
		return extensionRuntime()?.getManifest?.().version;
	} catch {
		return undefined;
	}
}

function installLink(href: string): HTMLAnchorElement {
	const link = document.createElement("a");
	link.href = href;
	link.textContent = "Install";
	return link;
}

export async function attachExtensionVersion(
	root: ParentNode = document,
): Promise<void> {
	const element = root.querySelector<HTMLElement>("[data-version]");
	if (!element) return;
	const installed = manifestVersion();
	if (!installed) {
		element.textContent = "assist unknown";
		return;
	}
	element.textContent = `assist v${installed}`;
	const latest = await fetchLatestExtension();
	if (!latest) {
		element.textContent = `assist v${installed} · couldn't check for updates (server unreachable)`;
		return;
	}
	const { build } = latest;
	if (!build) {
		element.textContent = `assist v${installed} · no local build (run assist extension)`;
		return;
	}
	if (!isNewerBuild(build.version, installed)) {
		element.textContent = `assist v${installed} · up to date`;
		return;
	}
	element.textContent = `assist v${installed} installed · v${build.version} built `;
	if (build.installLink) element.append(installLink(build.installLink));
}
