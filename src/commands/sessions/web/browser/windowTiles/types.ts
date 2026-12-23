export type Rect = { x: number; y: number; width: number; height: number };

type EarlierPlace = {
	outer: Rect;
	unmaximizedOuter: Rect;
	maximized: boolean;
};

export type DesktopWindow = EarlierPlace & {
	hwnd: string;
	pid: number;
	process: string;
	assist: boolean;
	monitorIndex: number;
	onOtherVirtualDesktop: boolean;
	minimized: boolean;
	topmost: boolean;
	overlay: boolean;
	owned: boolean;
	visibleFrame: Rect;
};

export type Desktop = {
	monitors: { primary: boolean; workArea: Rect }[];
	windowsFrontToBack: DesktopWindow[];
	openedHwnd: string | null;
};

export type TrackedWindow = {
	hwnd: string;
	pid: number;
	agent: boolean;
	assist?: boolean;
	earlier: EarlierPlace;
	placedFrame?: Rect;
	movedByUser?: boolean;
};

export type OrderedBrowser = { window: DesktopWindow; entry: TrackedWindow };

export type Placement = {
	moves: { hwnd: string; to: Rect; temporary?: boolean }[];
	restores: ({ hwnd: string } & EarlierPlace)[];
	raise?: string;
};

export type TilePlan = Placement & { tracked: TrackedWindow[] };

export type PlacedWindow = { hwnd: string; visibleFrame: Rect; ok: boolean };

export type WindowTilerParts = {
	readDesktop: (openedMarker?: string) => Promise<Desktop>;
	placeWindows: (placement: Placement) => Promise<PlacedWindow[]>;
	tracked: {
		load: () => TrackedWindow[];
		save: (windows: TrackedWindow[]) => void;
	};
};
