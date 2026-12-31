import Link from "@mui/material/Link";
import type { SessionInfo } from "../../types";
import { useNodeSelectionContext } from "../../useNodeSelectionContext";
import { serverLabel } from "./serverLabel";
import { serverLinkTarget } from "./serverLinkTarget";

export function PortLink({ session }: { session: SessionInfo }) {
	const { nodes } = useNodeSelectionContext();
	const { port } = session;
	if (!port) return null;
	const { url, title } = serverLinkTarget({ ...session, port }, nodes);
	return (
		<Link
			href={url}
			title={title}
			target="_blank"
			rel="noopener noreferrer"
			color="inherit"
			onMouseDown={(e) => e.stopPropagation()}
			onClick={(e) => e.stopPropagation()}
		>
			{serverLabel(session)}
		</Link>
	);
}
