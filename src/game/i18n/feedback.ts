import type { Language } from "./types";

// 2026-12-12: the feedback envelope on the title screen (the message is sent through Web3Forms).
type FeedbackCopy = {
  envelopeLabel: string;
  title: string;
  ratingLabel: string;
  ratingStar: (n: number) => string;
  commentLabel: string;
  commentPlaceholder: string;
  nameLabel: string;
  emailLabel: string;
  optional: string;
  note: string;
  send: string;
  sending: string;
  close: string;
  success: string;
  errorEmpty: string;
  errorEmail: string;
  errorGeneric: string;
  errorRateLimit: string;
  errorWait: string;
};

export const feedbackCopy: Record<Language, FeedbackCopy> = {
  es: {
    envelopeLabel: "Dejar un comentario",
    title: "¿Qué te parece el juego?",
    ratingLabel: "Valoración (opcional)",
    ratingStar: (n) => `${n} de 5 estrellas`,
    commentLabel: "Tu comentario",
    commentPlaceholder: "Qué te ha gustado, dónde te has atascado, qué cambiarías…",
    nameLabel: "Nombre",
    emailLabel: "Correo de contacto",
    optional: "(opcional)",
    note: "Tu comentario se enviará mediante Web3Forms y me llegará por correo. El nombre y el correo son opcionales; solo los uso para poder responderte.",
    send: "Enviar",
    sending: "Enviando…",
    close: "Cerrar",
    success: "¡Gracias! Tu comentario ha llegado.",
    errorEmpty: "Escribe un comentario antes de enviar.",
    errorEmail: "Ese correo no parece válido. Corrígelo o déjalo en blanco.",
    errorGeneric: "No se ha podido enviar. Inténtalo de nuevo en un rato.",
    errorRateLimit: "Demasiados envíos seguidos. Prueba de nuevo en unos minutos.",
    errorWait: "Acabas de enviar un comentario. Gracias; espera un minuto antes de mandar otro.",
  },
  en: {
    envelopeLabel: "Leave feedback",
    title: "What do you think of the game?",
    ratingLabel: "Rating (optional)",
    ratingStar: (n) => `${n} out of 5 stars`,
    commentLabel: "Your comment",
    commentPlaceholder: "What you liked, where you got stuck, what you would change…",
    nameLabel: "Name",
    emailLabel: "Contact email",
    optional: "(optional)",
    note: "Your comment will be sent through Web3Forms and will reach me by email. Name and email are optional; I only use them to reply to you.",
    send: "Send",
    sending: "Sending…",
    close: "Close",
    success: "Thank you! Your comment has arrived.",
    errorEmpty: "Please write a comment before sending.",
    errorEmail: "That email does not look valid. Fix it or leave it empty.",
    errorGeneric: "It could not be sent. Please try again in a little while.",
    errorRateLimit: "Too many sends in a row. Please try again in a few minutes.",
    errorWait: "You just sent a comment. Thank you; please wait a minute before sending another.",
  },
};
