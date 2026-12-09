import ExtensionIcon from "@mui/icons-material/Extension";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import type { ExtensionUpdateStatus } from "../../../../../../shared/ExtensionUpdateStatus";
import { useNodeUpdatesContext } from "../../useNodeUpdatesContext";

function installable(extension: ExtensionUpdateStatus | undefined): boolean {
	if (!extension?.installLink) return false;
	return !extension.connected || extension.behind;
}

function versionsText(extension: ExtensionUpdateStatus | undefined): string {
	if (!extension?.installLink) return "no local build (run assist extension)";
	const installed = extension.connected
		? `v${extension.connected} installed`
		: "not connected";
	if (!installable(extension)) return `${installed} · up to date`;
	return `${installed} · v${extension.latest} built · click to install`;
}

export function FirefoxExtensionMenuItem({ onClose }: { onClose: () => void }) {
	const { entries } = useNodeUpdatesContext();
	const extension = entries.find((entry) => entry.local)?.status?.extension;
	const enabled = installable(extension);
	return (
		<MenuItem
			component="a"
			href={enabled ? extension?.installLink : undefined}
			disabled={!enabled}
			onClick={onClose}
		>
			<ListItemIcon>
				<ExtensionIcon fontSize="small" />
			</ListItemIcon>
			<ListItemText
				primary="Firefox extension"
				secondary={versionsText(extension)}
			/>
		</MenuItem>
	);
}
