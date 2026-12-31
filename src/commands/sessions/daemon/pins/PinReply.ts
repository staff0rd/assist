import type { PinDestination } from "../../../notify/PinDelivery";

/** Tells the requesting CLI where its PIN goes; when not `shown`, the CLI notifies on this node itself. */
export type PinReply = (route: PinDestination & { shown: boolean }) => void;
