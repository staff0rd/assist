import type { IncomingMessage, ServerResponse } from "node:http";
import { parseItemId } from "../formatItemId";
import { applyCwdFromReq } from "./applyCwdFromReq";
import { deleteItemComment } from "./deleteItemComment";
import { postItemMove } from "./postItemMove";
import { rewindItemPhase } from "./rewindItemPhase";
import { deleteItem, patchItemStar, patchItemStatus } from "./shared";
import { getItemById } from "./getItemById";

type RouteHandler = (
	req: IncomingMessage,
	res: ServerResponse,
	match: RegExpMatchArray,
) => void | Promise<void>;

type ItemRoute = { pattern: RegExp; method: string; run: RouteHandler };

const itemId = (match: RegExpMatchArray, group = 1): number =>
	parseItemId(match[group]);
const subId = (match: RegExpMatchArray, group: number): number =>
	Number.parseInt(match[group], 10);

const routes: ItemRoute[] = [
	{
		pattern: /^\/api\/items\/(a?\d+)\/rewind$/,
		method: "POST",
		run: (req, res, m) => rewindItemPhase(req, res, itemId(m)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)\/star$/,
		method: "POST",
		run: (req, res, m) => patchItemStar(req, res, itemId(m)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)\/move$/,
		method: "POST",
		run: (req, res, m) => postItemMove(req, res, itemId(m)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)\/comments\/(\d+)$/,
		method: "DELETE",
		run: (_req, res, m) => deleteItemComment(res, itemId(m), subId(m, 2)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)$/,
		method: "GET",
		run: (req, res, m) => getItemById(req, res, itemId(m)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)$/,
		method: "PATCH",
		run: (req, res, m) => patchItemStatus(req, res, itemId(m)),
	},
	{
		pattern: /^\/api\/items\/(a?\d+)$/,
		method: "DELETE",
		run: (_req, res, m) => deleteItem(res, itemId(m)),
	},
];

export async function handleItemRoute(
	req: IncomingMessage,
	res: ServerResponse,
	pathname: string,
): Promise<boolean> {
	for (const route of routes) {
		const match = pathname.match(route.pattern);
		if (match && req.method === route.method) {
			if (route.method !== "GET") applyCwdFromReq(req);
			await route.run(req, res, match);
			return true;
		}
	}
	return false;
}
