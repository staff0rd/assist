import Box from "@mui/material/Box";
import { formatItemId } from "../../../../../backlog/formatItemId";
import type { BacklogItem } from "../../../../../backlog/web/ui/types";
import { useScreenTiming } from "../../clientTimings/useScreenTiming";
import type { SessionSocket } from "../../useSessionSocket";
import { PhoneBackButton } from "../PhoneBackButton";
import { PhoneNavBar } from "../PhoneNavBar";
import { phoneEmptySx } from "../phoneEmptySx";
import type { BacklogItemScope } from "./backlogItemPath";
import { PhoneItemBody } from "./PhoneItemBody";
import { PhoneItemActions } from "./PhoneItemActions";
import { usePhoneBacklogItem } from "./usePhoneBacklogItem";
import { usePhoneStart } from "./usePhoneStart";

function LoadedItem({
	socket,
	item,
	scope,
}: {
	socket: SessionSocket;
	item: BacklogItem;
	scope: BacklogItemScope;
}) {
	const start = usePhoneStart(socket, item, scope);
	return (
		<>
			<PhoneItemBody item={item} scope={scope} />
			<PhoneItemActions item={item} start={start} />
		</>
	);
}

export function PhoneBacklogItemScreen({ socket }: { socket: SessionSocket }) {
	const { id, scope, load } = usePhoneBacklogItem();
	useScreenTiming("backlog-item", load.state !== "loading", String(id));
	return (
		<>
			<PhoneNavBar
				left={<PhoneBackButton />}
				title={id === undefined ? "Backlog" : formatItemId(id)}
			/>
			{load.state === "loaded" ? (
				<LoadedItem socket={socket} item={load.item} scope={scope} />
			) : (
				<Box sx={phoneEmptySx}>
					{load.state === "loading"
						? "Loading…"
						: load.state === "error"
							? load.message
							: "Item not found"}
				</Box>
			)}
		</>
	);
}
