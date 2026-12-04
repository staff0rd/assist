import { isNativeApp } from "./isNativeApp";
import { viewerId } from "./viewerId";

export const viewerFields = {
	viewerId,
	...(isNativeApp && { viewerApp: true }),
};
