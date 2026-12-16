import { useMemo, useRef } from "react";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { usePinCard } from "../PhonePinCard/pinCardStore";
import { createPullStore } from "./createPullStore";
import { useAskCollapse } from "./useAskCollapse";
import { usePendingAsk } from "./usePendingAsk";
import { useBottomAnchor } from "./useBottomAnchor";
import { useReaderScrollCollapse } from "./useReaderScrollCollapse";
import { useTugToExpand } from "./useTugToExpand";

export function usePhoneAskCollapse(
	sessionId: string,
	selected: PrPreview | undefined,
) {
	const ask = usePendingAsk(selected);
	const pinCard = usePinCard(sessionId);
	const footer = ask && !pinCard ? ask.footer : undefined;
	const collapsible = footer !== undefined;
	const { collapsed, collapse, expand } = useAskCollapse(
		collapsible ? ask?.requestId : undefined,
	);
	const transcriptRef = useRef<HTMLDivElement>(null);
	useReaderScrollCollapse(transcriptRef, {
		collapsible,
		collapsed,
		onCollapse: collapse,
	});
	const pull = useMemo(createPullStore, []);
	useTugToExpand(transcriptRef, { collapsed, onExpand: expand }, pull);
	useBottomAnchor(transcriptRef, collapsible);
	return { footer, collapsible, collapsed, expand, pull, transcriptRef };
}
