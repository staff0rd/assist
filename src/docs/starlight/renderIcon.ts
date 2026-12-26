import AccountBalanceOutlined from "@mui/icons-material/AccountBalanceOutlined";
import ArrowDropDown from "@mui/icons-material/ArrowDropDown";
import CloseFullscreen from "@mui/icons-material/CloseFullscreen";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import Menu from "@mui/icons-material/Menu";
import MoreVert from "@mui/icons-material/MoreVert";
import OpenInFull from "@mui/icons-material/OpenInFull";
import PlayArrow from "@mui/icons-material/PlayArrow";
import Replay from "@mui/icons-material/Replay";
import RestartAlt from "@mui/icons-material/RestartAlt";
import Settings from "@mui/icons-material/Settings";
import StarBorder from "@mui/icons-material/StarBorder";
import TaskAlt from "@mui/icons-material/TaskAlt";
import { createElement, type ElementType } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const icons: Record<string, ElementType> = {
	AccountBalanceOutlined,
	ArrowDropDown,
	CloseFullscreen,
	DeleteOutlined,
	HelpOutlineOutlined,
	Menu,
	MoreVert,
	OpenInFull,
	PlayArrow,
	Replay,
	RestartAlt,
	Settings,
	StarBorder,
	TaskAlt,
};

export function renderIcon(name: string): string {
	const icon = Object.hasOwn(icons, name) ? icons[name] : undefined;
	if (!icon)
		throw new Error(
			`Unknown :icon[${name}], expected one of ${Object.keys(icons).join(", ")}`,
		);
	const markup = renderToStaticMarkup(createElement(icon));
	const paths = /<svg[^>]*>(.*)<\/svg>/s.exec(markup)?.[1] ?? "";
	return `<span class="assist-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">${paths}</svg></span>`;
}
