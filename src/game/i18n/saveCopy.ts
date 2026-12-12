import type { Language } from "./types";

// Texts of the saved game on the title screen (2026-11-18). NEW TEXT, awaiting Kilian's review.
export const saveCopy: Record<Language, {
  continueButton: string;
  lastGameButton: string;
  lastGameHint: string;
  loadGameHint: string;
  saved: string;
  saveButton: string;
  title: string;
  intro: string;
  copy: string;
  copied: string;
  load: string;
  loaded: string;
  invalid: string;
  empty: string;
  placeholder: string;
  close: string;
}> = {
  es: {
    continueButton: "Continuar",
    lastGameButton: "Última partida",
    lastGameHint: "Sigue donde lo dejaste (se guarda solo).",
    loadGameHint: "Pega el texto de una partida guardada.",
    saved: "Partida guardada.",
    saveButton: "Cargar partida",
    title: "Partida guardada",
    intro: "El juego se guarda solo cada amanecer y cuando eliges «Guardar partida» en la pausa, en este navegador. Aquí puedes copiar esa partida como texto o pegar la de otro navegador.",
    copy: "Copiar partida",
    copied: "Partida copiada. Pégala donde quieras guardarla.",
    load: "Cargar texto pegado",
    loaded: "Partida cargada. Pulsa «Continuar» y elige «Última partida».",
    invalid: "Ese texto no es una partida válida.",
    empty: "Aún no hay partida guardada: guarda desde la pausa o espera al amanecer del día 2.",
    placeholder: "Pega aquí el texto de una partida (empieza por UP1:)",
    close: "Cerrar",
  },
  en: {
    continueButton: "Continue",
    lastGameButton: "Last game",
    lastGameHint: "Pick up where you left off (it saves itself).",
    loadGameHint: "Paste the text of a saved game.",
    saved: "Game saved.",
    saveButton: "Load game",
    title: "Saved game",
    intro: "The game saves itself at every dawn and when you choose \"Save game\" in the pause menu, in this browser. Here you can copy that game as text or paste one from another browser.",
    copy: "Copy saved game",
    copied: "Game copied. Paste it wherever you want to keep it.",
    load: "Load pasted text",
    loaded: "Game loaded. Press \"Continue\" and choose \"Last game\".",
    invalid: "That text is not a valid saved game.",
    empty: "There is no saved game yet: save from the pause menu or wait for the dawn of Day 2.",
    placeholder: "Paste the text of a saved game here (it starts with UP1:)",
    close: "Close",
  },
};
