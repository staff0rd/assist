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
	/** Set on macOS for a window in another Space or in full screen, which nothing may move until it is back. */
	outOfReach?: boolean;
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
	/** The key of the session whose window it is, when an agent command opened it. */
	owner?: string;
	usedAt?: number;
	earlier: EarlierPlace;
	placedFrame?: Rect;
	movedByUser?: boolean;
};

export type OrderedBrowser = { window: DesktopWindow; entry: TrackedWindow };

export type Placement = {
	moves: { hwnd: string; to: Rect; temporary?: boolean }[];
	restores: ({ hwnd: string } & EarlierPlace)[];
	raise?: string;
	close?: string;
};

export type TilePlan = Placement & { tracked: TrackedWindow[] };

/** Who the opened window is for, and which owners' sessions have ended. */
export type Opening = { owner: string; at: number; ended: Set<string> };

export type PlacedWindow = { hwnd: string; visibleFrame: Rect; ok: boolean };

export type WindowTilerParts = {
	/** Assist makes room each time it is needed, even after the user moved it. */
	makesRoomAgain?: boolean;
	readDesktop: (openedMarker?: string) => Promise<Desktop>;
	placeWindows: (placement: Placement) => Promise<PlacedWindow[]>;
	endedOwners: (owners: string[]) => Promise<Set<string>>;
	tracked: {
		load: () => TrackedWindow[];
		save: (windows: TrackedWindow[]) => void;
	};
};
