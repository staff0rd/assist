import { type IncomingMessage, type ServerResponse } from "node:http";
import { respondJson } from "../../../shared/web";
import { allowExtensionOrigin } from "./fromGithub/allowExtensionOrigin";
import { SUBMIT_SIGNIN_PATH } from "../../extension/browserLink/types";
import { arrivedOverLink } from "./arrivedOverLink";
import { forwardSigninToPeer } from "./browser/forwardSigninToPeer";
import { forwardToPeer } from "./forwardToPeer";
import { logLinkedRequest } from "./logLinkedRequest";
import { proxyTarget } from "./proxyTarget";

export async function proxyToNode(
	req: IncomingMessage,
	res: ServerResponse,
): Promise<boolean> {
	if (arrivedOverLink(req)) logLinkedRequest(req, res);
	const target = proxyTarget(req);
	if (target.kind === "local") return false;
	allowExtensionOrigin(req, res);
	if (target.kind === "unknown") {
		console.log(
			`link ${target.node} http: ${req.method} ${req.url} -> no such link`,
		);
		respondJson(res, 404, { error: `No link to node ${target.node}` });
		return true;
	}
	const forward =
		target.url.pathname === SUBMIT_SIGNIN_PATH
			? forwardSigninToPeer
			: forwardToPeer;
	await forward(req, res, target.node, target.url);
	return true;
}
