import { parseBrowserRequestBody } from "../../shared/parseBrowserRequestBody";
import type { PrPreview } from "../../shared/SessionInfoBase";

export const isSigninPreview = ({ kind, body }: PrPreview): boolean =>
	kind === "browser-request" &&
	parseBrowserRequestBody(body)?.signin !== undefined;
