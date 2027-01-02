import type { OpAccount } from "../../browser/signin/listOpAccounts";
import type { SigninField } from "../../extension/browserLink/types";

/** Served only to a page open on the web server's own computer, whose 1Password CLI they use. */
export const onePasswordPaths = {
	offer: "/api/browser/1password",
	logins: "/api/browser/1password/logins",
	signin: "/api/browser/1password/signin",
};

/** Whether the pane can fill a sign-in from 1Password. `problem` says why not, on a computer that could be set up to. */
export type OnePasswordOffer = { usable: boolean; problem?: string };

/** `preferred` is the ID of the login that the agent's command named, when it is one of them. */
export type OfferedLogins = {
	logins: {
		id: string;
		title: string;
		vault: string;
		/** The account it is in, when there are several. */
		account?: OpAccount;
	}[];
	/** The names of the accounts searched, when there are several. */
	searched: string[];
	/** A sentence for each account that could not be searched. */
	warnings: string[];
	preferred?: string;
};

/** Signs in with the 1Password item `login`. `node` is the linked node that holds `request`. */
export type OnePasswordSignin = {
	request: string;
	host: string;
	login: string;
	/** The ID of the account `login` is in, when there are several. */
	account?: string;
	/** What the page asks for. */
	fields: SigninField[];
	/** What it may ask for next, sent when the login has it. */
	later?: SigninField[];
	node?: string;
};
