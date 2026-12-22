import { extensionRuntime } from "../sendToAssist/extensionRuntime";

export function embeddedFrameId(iframe: Element): number | undefined {
	const frameId = extensionRuntime()?.getFrameId?.(iframe);
	return frameId !== undefined && frameId > 0 ? frameId : undefined;
}
