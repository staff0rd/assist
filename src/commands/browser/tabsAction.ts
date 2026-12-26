import type { TabsAction } from "../extension/browserLink/types";
import { navigateTarget } from "../extension/browserLink/navigateTarget";

export type TabsOptions = {
	open?: string;
	close?: string;
	focus?: string;
	login?: string;
	doing?: string;
	server: string;
	browser?: string;
};

function tabId(raw: string): number {
	if (!/^\d+$/.test(raw.trim()))
		throw new Error(
			`${JSON.stringify(raw)} is not a tab id from \`assist browser tabs\``,
		);
	return Number(raw);
}

export function tabsAction(options: TabsOptions): TabsAction {
	if (options.login !== undefined && options.open === undefined)
		throw new Error("--login needs --open <url>");
	if (options.login !== undefined && options.browser !== undefined)
		throw new Error(
			"--login works only in the agent profile, so not with --browser",
		);
	const given = [options.open, options.close, options.focus].filter(
		(value) => value !== undefined,
	);
	if (given.length > 1)
		throw new Error("pass only one of --open, --close and --focus");
	if (options.close !== undefined)
		return { action: "close", tabId: tabId(options.close) };
	if (options.focus !== undefined)
		return { action: "focus", tabId: tabId(options.focus) };
	if (options.open === undefined) return { action: "list" };
	const to = navigateTarget(options.open);
	if (!to || to === "back" || to === "forward")
		throw new Error(`${JSON.stringify(options.open)} is not an http(s) URL`);
	return { action: "open", to };
}
