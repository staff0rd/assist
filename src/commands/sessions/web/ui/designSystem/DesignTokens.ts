import type { PaletteMode, SimplePaletteColorOptions } from "@mui/material";
import type { ITheme } from "@xterm/xterm";

type ChromeColors = {
	secondary: string;
	hover: string;
	active: string;
	dot: string;
	dotRing: string;
	level: { ok: string; warn: string; over: string };
};

type StatusBarColors = ChromeColors & {
	background: string;
	text: string;
	hoverText: string;
	readyText: string;
};

type ColorTokens = {
	background: string;
	surface: string;
	raised: string;
	line: string;
	lineSoft: string;
	text: { primary: string; secondary: string; disabled: string };
	selected: string;
	wash: {
		warning: string;
		error: string;
		accent: string;
		check: string;
		success: string;
		shell: string;
	};
	well: string;
	stripe: string;
	track: string;
	codeWash: string;
	mark: { background: string; text: string };
	diffWord: { added: string; removed: string };
	overlay: { background: string; text: string };
	scrim: string;
	pushDim: string;
	appBar?: { background: string; text: string };
	onAppBar: ChromeColors & { reading: string };
	onMenu: { reading: string; level: { warn: string; over: string } };
	statusBar: StatusBarColors;
	primary: SimplePaletteColorOptions;
	secondary: SimplePaletteColorOptions;
	success: SimplePaletteColorOptions;
	warning: SimplePaletteColorOptions;
	error: SimplePaletteColorOptions;
	info: SimplePaletteColorOptions;
	check: SimplePaletteColorOptions;
};

type ElevationTokens = {
	appBar: number;
	overlay: string;
	dialog: string;
	stuckHeader: string;
	pushEdge: string;
};

type ModeTokens = {
	color: ColorTokens;
	terminal: ITheme;
	elevation: ElevationTokens;
};

type TypeScale = {
	caption: number;
	body2: number;
	body1: number;
	subtitle2: number;
	subtitle1: number;
	h6: number;
	h5: number;
	h4: number;
	button: number;
};

export type Density = "desktop" | "touch";

type MotionTokens = {
	push: { duration: number; easing: string; parallax: number };
	crossfade: { duration: number; easing: string };
	split: { duration: number; easing: string };
	swipe: { edgeZone: number; activation: number };
	tug: {
		threshold: number;
		follow: number;
		maxGrowth: number;
		wheelStep: number;
		wheelMax: number;
		wheelSettle: number;
		pillGrowth: number;
		pillReady: number;
	};
};

type DensityTokens = {
	target: number;
	listRow: number;
	bar: number;
	iconButton: {
		side: number;
		icon: number;
		smallSide: number;
		smallTarget: number;
		smallIcon: number;
	};
	button: { minHeight: number; fontSize: number; paddingX: number };
	switch: { width: number; height: number; thumb: number };
	inputFontSize: number;
	filterSelectMinWidth: number;
	suggestionListMaxHeight: number;
	resultMaxHeight: number;
	reviewDialog: { title: number; item: number; option: number };
	newSessionDialogWidth: number;
	configSourceColumnWidth: number;
	chip: { height: number; dot: number };
	meter: {
		height: number;
		swatch: number;
		markerOverhang: number;
		sectionBar: number;
	};
	contextPopover: { width: number; listMaxHeight: number };
	tabBar: {
		height: number;
		icon: number;
		label: number;
		badge: number;
		dot: number;
		insetTrim: number;
	};
};

export type DesignTokens = {
	dark: ModeTokens;
	light: ModeTokens;
	font: { ui: string; mono: string; terminal: string };
	type: {
		fontSize: number;
		terminalFontSize: number;
		secondaryFontSize: number;
		scale: TypeScale;
		button: { textTransform: "none"; fontWeight: number };
	};
	radius: { sm: number; md: number };
	selection: { ringWidth: number; titleWeight: number };
	spacing: number;
	sparkline: { width: number; height: number; strokeWidth: number };
	motion: MotionTokens;
	densities: Record<Density, DensityTokens>;
};

export type ActiveTokens = Omit<DesignTokens, "dark" | "light" | "densities"> &
	ModeTokens & { mode: PaletteMode; density: DensityTokens };
