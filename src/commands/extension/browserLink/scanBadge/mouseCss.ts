import { slateDesign } from "../../../sessions/web/ui/designSystem/slateDesign";

const { color } = slateDesign.dark;

export const RIPPLE_MS = 600;
export const RIPPLE_GAP_MS = 140;
export const OUTLINE_MS = 1100;

const MOUSE_PX = 36;
const ARTWORK_UNITS = 24;
// why: the arrow's tip is drawn at 1,1 so its outline is not clipped
const TIP_PX = MOUSE_PX / ARTWORK_UNITS;

export const mouseSvg = `<svg class="mouse" viewBox="0 0 ${ARTWORK_UNITS} ${ARTWORK_UNITS}"><path d="M1 1v17.2l4.5-4.1 3 6.9 3.4-1.5-3-6.7h6.3z"/></svg>`;

export const mouseCss = `
.mouse { position: absolute; left: -${TIP_PX}px; top: -${TIP_PX}px; width: ${MOUSE_PX}px; height: ${MOUSE_PX}px; overflow: visible; transform-origin: ${TIP_PX}px ${TIP_PX}px; filter: drop-shadow(0 3px 5px rgba(0,0,0,.5)); opacity: 0; transition: opacity .2s; }
.mouse.shown { opacity: 1; }
.mouse path { fill: #fff; stroke: ${color.background}; stroke-width: 1.6; stroke-linejoin: round; }
.ripple { position: absolute; box-sizing: border-box; width: 64px; height: 64px; margin: -32px; border: 4px solid ${color.primary.main}; border-radius: 50%; box-shadow: 0 0 0 1px ${color.background}, inset 0 0 0 1px ${color.background}; animation: ripple ${RIPPLE_MS}ms ease-out both; }
.ripple.late { animation-delay: ${RIPPLE_GAP_MS}ms; }
.ripple.still { animation: none; }
.outline { position: absolute; box-sizing: border-box; border: 3px solid ${color.primary.main}; border-radius: 8px; box-shadow: 0 0 0 1px ${color.background}, 0 0 18px ${color.primary.main}b3; animation: outline ${OUTLINE_MS}ms ease both; }
.outline.still { animation: none; }
@keyframes outline { from, to { opacity: 0; } 14%, 80% { opacity: 1; } }
@keyframes ripple { from { transform: scale(.2); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }
`;
