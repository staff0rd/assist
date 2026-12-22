import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useOpenRules } from "../../../useOpenRules";

export function RulesButton() {
	const openRules = useOpenRules();
	return (
		<Tooltip title="Rules">
			<IconButton
				size="small"
				sx={{ color: "inherit" }}
				aria-label="Rules"
				onClick={() => openRules()}
			>
				<AccountBalanceOutlinedIcon fontSize="small" />
			</IconButton>
		</Tooltip>
	);
}
