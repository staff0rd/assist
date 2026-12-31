/** Why a PIN went to the node it did. */
export type PinRule = "active-viewer" | "last-used-dashboard" | "local";

export type PinDestination = { node: string; rule: PinRule; app?: boolean };

export type PinDelivery = PinDestination & { delivered: boolean };
