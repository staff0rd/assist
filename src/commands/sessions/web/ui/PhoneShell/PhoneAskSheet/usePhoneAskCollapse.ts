import { useEffect, useMemo, useRef } from "react";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { usePreviewCloseContext } from "../../App/SessionContent/usePreviewCloseContext";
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
	const { askingId } = usePreviewCloseContext();
	const asking = askingId !== undefined && askingId === ask?.requestId;
	useEffect(() => {
		if (asking) expand();
	}, [asking, expand]);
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
