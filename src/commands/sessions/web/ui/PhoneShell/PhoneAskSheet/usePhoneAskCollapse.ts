import { useMemo, useRef } from "react";
import type { SessionInfo } from "../../types";
import { pendingPreview } from "../pendingPreview";
import { usePinCard } from "../PhonePinCard/pinCardStore";
import { previewFooter } from "./previewFooter";
import { createPullStore } from "./createPullStore";
import { useAskCollapse } from "./useAskCollapse";
import { useBottomAnchor } from "./useBottomAnchor";
import { useReaderScrollCollapse } from "./useReaderScrollCollapse";
import { useTugToExpand } from "./useTugToExpand";

export function usePhoneAskCollapse(session: SessionInfo) {
	const preview = pendingPreview(session);
	const pinCard = usePinCard(session.id);
	const footer = preview && !pinCard ? previewFooter(preview) : undefined;
	const collapsible = footer !== undefined;
	const { collapsed, collapse, expand } = useAskCollapse(
		collapsible ? preview?.requestId : undefined,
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
