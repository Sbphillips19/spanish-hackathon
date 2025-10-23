export const normalizeNfc = (value: string) => value.normalize("NFC").trim();

export const formatSlot = (slot: string) => slot.replace(/_/g, " ");
