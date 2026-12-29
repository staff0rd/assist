import type { BrowserTarget } from "../requestBrowser";

export type SigninOptions = BrowserTarget & {
	item?: string;
	url?: string;
	frame?: string;
	usernameRef?: string;
	passwordRef?: string;
	codeRef?: string;
	doing: string;
};
