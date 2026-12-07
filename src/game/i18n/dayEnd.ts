import type { Language } from "./types";

// The end of a day: what the Doctor thinks when the last patient is treated, and the sign at the
// top right. New text, awaiting Kilian's review. The Day 1 line is his own wording.
export const dayEndCopy: Record<
  Language,
  {
    thoughts: Record<string, string>;
    sign: string;
    sleep: string;
    notYetSleepy: string;
    // 2026-12-01 (Kilian): the summary under the sign. NEW TEXT, awaiting his review.
    patientsDone: string;
    errandsDone: string;
    errandsPending: (count: number) => string;
  }
> = {
  es: {
    thoughts: {
      "chapter-1": "Creo que por hoy he hecho un buen trabajo. Debería descansar.",
      "chapter-2": "Hoy ha dado mucho de sí, y ha salido bien. Será mejor que descanse.",
      "chapter-3": "Estoy cansado, pero contento. Mañana será otro día: a descansar.",
    },
    sign: "Ve a tu habitación",
    // 2026-12-01 (Kilian): the label over the bed (and of the [E] there) says what it does.
    sleep: "Finalizar día",
    notYetSleepy: "Aún queda trabajo por hacer. No es hora de dormir.",
    patientsDone: "✓ Todos los pacientes atendidos",
    errandsDone: "✓ Todos los encargos hechos",
    errandsPending: (count) => (count === 1 ? "Queda 1 encargo sin hacer" : `Quedan ${count} encargos sin hacer`),
  },
  en: {
    thoughts: {
      "chapter-1": "I think I've done a good day's work. I should get some rest.",
      "chapter-2": "Today gave a lot, and it went well. I'd better rest.",
      "chapter-3": "I'm tired, but glad. Tomorrow is another day: time to rest.",
    },
    sign: "Go to your room",
    sleep: "End day",
    notYetSleepy: "There is still work to do. It is not time to sleep.",
    patientsDone: "✓ All patients treated",
    errandsDone: "✓ All errands completed",
    errandsPending: (count) => (count === 1 ? "1 errand still to do" : `${count} errands still to do`),
  },
};
