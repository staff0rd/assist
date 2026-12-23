import type { WindowOwner } from "../../../extension/browserLink/types";

export const ownerKey = ({ session }: WindowOwner) => session ?? "shared";
