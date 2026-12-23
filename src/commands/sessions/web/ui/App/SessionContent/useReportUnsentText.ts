import { useEffect, useId } from "react";
import { usePreviewCloseContext } from "./usePreviewCloseContext";

/** Makes the preview's X ask before it discards `text`, such as "your note". */
export function useReportUnsentText(text: string | undefined): void {
	const { report } = usePreviewCloseContext();
	const source = useId();
	useEffect(() => {
		report(source, text);
		return () => report(source, undefined);
	}, [report, source, text]);
}
