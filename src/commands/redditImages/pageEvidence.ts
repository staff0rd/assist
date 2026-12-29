import {controlLabels} from "./controlLabels";
import { parse, type DefaultTreeAdapterMap } from "parse5";
import { phrases } from "./pageFailure";
import { attr, hidden } from "./hidden";

type Node = DefaultTreeAdapterMap["node"];
type Element = DefaultTreeAdapterMap["element"];

function matches(text: string) {
	const normal = text
		.toLowerCase()
		.replaceAll("’", "'")
		.replace(/\s+/g, " ")
		.replace(
			/please wait while we verify you(?: are|'re) (?:a )?human/g,
			"please wait while we verify",
		);
	return phrases.filter((p) => normal.includes(p)).slice(0, 8);
}

export function pageEvidence(html: string, url: string) {
	const controls: string[] = [];
	let title: string[] = [];
	let app: Element | undefined;
	let loginButton = false;
	function visit(node: Node): string {
		if ("value" in node) return node.value;
		if (!("childNodes" in node)) return "";
		if (!("tagName" in node)) return node.childNodes.map(visit).join(" ");
		if (hidden(node)) return "";
		if (node.tagName === "shreddit-app") app ??= node;
		if (node.tagName === "a" && attr(node, "id") === "login-button")
			loginButton = true;
		const text = node.childNodes.map(visit).join(" ");
		if (node.tagName === "title") {
			title = matches(text);
			return "";
		}
		controls.push(...controlLabels(node,text));
		return text;
	}
	const wording = matches(visit(parse(html)));
	const pool = app && attr(app, "microapp-pool");
	return {
		snapshot:!!html.trim(),
		title,
		wording,
		controls: matches(controls.join(" ")),
		loginButton: html.trim() ? loginButton : null,
		pool:
			pool === "logged-in" || pool === "logged-out"
				? pool
				: pool
					? "other"
					: "unknown",
		challengeMarker: URL.canParse(url)
			? new URL(url).searchParams.has("js_challenge")
			: null,
	} as const;
}
