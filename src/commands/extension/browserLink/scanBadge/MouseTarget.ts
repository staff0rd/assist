import type { Point } from "./pointOnGlide";

export type MouseTarget = Point & { width: number; height: number };

export type MouseGesture = "click" | "outline";
