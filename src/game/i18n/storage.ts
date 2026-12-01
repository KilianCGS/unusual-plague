import type { Language } from "./types";

type StorageCopy = {
  storageTitle: string;
  inventoryTitle: string;
  close: string;
  emptySlot: string;
  // Shown when the destination has no room for a new item type.
  noRoomInInventory: string;
  noRoomInStorage: string;
  // The note to the right of the panels (2026-12-01, Kilian): how to move a whole stack or half of it.
  moveHelpTitle: string;
  moveHelp: string[];
};

export const storageCopy: Record<Language, StorageCopy> = {
  es: {
    storageTitle: "Almacén",
    inventoryTitle: "Inventario",
    close: "Cerrar",
    emptySlot: "Hueco vacío",
    noRoomInInventory: "No tengo espacio para llevar esto.",
    noRoomInStorage: "El almacén está lleno.",
    moveHelpTitle: "Mover objetos",
    moveHelp: ["Clic: mueve todo el montón.", "Ctrl + clic: mueve la mitad."],
  },
  en: {
    storageTitle: "Storage",
    inventoryTitle: "Inventory",
    close: "Close",
    emptySlot: "Empty slot",
    noRoomInInventory: "I don't have room to carry this.",
    noRoomInStorage: "The storage is full.",
    moveHelpTitle: "Moving items",
    moveHelp: ["Click: moves the whole stack.", "Ctrl + click: moves half of it."],
  },
};
