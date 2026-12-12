"use client";

import { useEffect, useRef, useState } from "react";

import { feedbackCopy } from "../i18n/feedback";
import type { Language } from "../i18n/types";

// The public Web3Forms access key (meant to be public: it only identifies the form; the destination address lives in
// the Web3Forms account, never in this code). It comes from NEXT_PUBLIC_WEB3FORMS_KEY (.env.local / Vercel settings).
export const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";
const ENDPOINT = "https://api.web3forms.com/submit";
export const MAX_COMMENT_LENGTH = 1000;
const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 120;
// Anti-spam on top of the honeypot: a human needs a few seconds to write; and one send per minute per browser.
const MIN_OPEN_MS = 3000;
const COOLDOWN_MS = 60_000;
const COOLDOWN_KEY = "unusual-plague.feedback.lastSent";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "sending" | "sent";

function lastSentAt(): number {
  try {
    return Number(window.localStorage.getItem(COOLDOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function markSent() {
  try {
    window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // storage can be refused: the cooldown is only a courtesy
  }
}

export function FeedbackModal({ language, onClose }: { language: Language; onClose: () => void }) {
  const copy = feedbackCopy[language];
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bot, setBot] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const openedAt = useRef(0);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
    commentRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status !== "idle") return;

    const text = comment.trim();
    const contactEmail = email.trim();

    if (!text) return setError(copy.errorEmpty);
    if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) return setError(copy.errorEmail);
    if (Date.now() - lastSentAt() < COOLDOWN_MS) return setError(copy.errorWait);

    // Honeypot filled (a bot) or sent too fast: pretend it worked, send nothing.
    if (bot || Date.now() - openedAt.current < MIN_OPEN_MS) {
      setError(null);
      setStatus("sent");
      return;
    }

    setError(null);
    setStatus("sending");

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: "Unusual Plague: feedback",
          from_name: "Unusual Plague (game)",
          message: text,
          rating: rating > 0 ? `${rating}/5` : "(no rating)",
          language,
          ...(name.trim() ? { name: name.trim() } : null),
          ...(contactEmail ? { email: contactEmail } : null),
          botcheck: bot,
        }),
      });
      const data = (await response.json().catch(() => null)) as { success?: boolean } | null;

      if (response.ok && data?.success === true) {
        markSent();
        setStatus("sent");
        return;
      }

      setError(response.status === 429 ? copy.errorRateLimit : copy.errorGeneric);
    } catch {
      setError(copy.errorGeneric);
    }

    setStatus("idle");
  };

  return (
    <div className="about-panel-backdrop" onClick={onClose}>
      <section
        className="about-panel feedback-panel"
        aria-modal="true"
        role="dialog"
        aria-label={copy.title}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="about-panel-title">{copy.title}</h2>

        {status === "sent" ? (
          <>
            <p className="feedback-success" role="status">{copy.success}</p>
            <button className="begin-button about-panel-close" type="button" onClick={onClose}>
              {copy.close}
            </button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <fieldset className="feedback-rating">
              <legend>{copy.ratingLabel}</legend>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`feedback-star${n <= rating ? " is-on" : ""}`}
                  aria-label={copy.ratingStar(n)}
                  aria-pressed={n === rating}
                  onClick={() => setRating(n === rating ? 0 : n)}
                >
                  ★
                </button>
              ))}
            </fieldset>

            <label className="feedback-field">
              <span>{copy.commentLabel}</span>
              <textarea
                ref={commentRef}
                className="save-text"
                rows={5}
                maxLength={MAX_COMMENT_LENGTH}
                value={comment}
                placeholder={copy.commentPlaceholder}
                onChange={(event) => setComment(event.target.value)}
              />
              <small>{comment.length}/{MAX_COMMENT_LENGTH}</small>
            </label>

            <div className="feedback-contact">
              <label className="feedback-field">
                <span>{copy.nameLabel} {copy.optional}</span>
                <input
                  type="text"
                  className="feedback-input"
                  maxLength={MAX_NAME_LENGTH}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="feedback-field">
                <span>{copy.emailLabel} {copy.optional}</span>
                <input
                  type="email"
                  className="feedback-input"
                  maxLength={MAX_EMAIL_LENGTH}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
            </div>

            {/* Honeypot: invisible to people, bots tick it. Web3Forms also drops submissions that arrive with it ticked. */}
            <input
              type="checkbox"
              name="botcheck"
              className="feedback-honeypot"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              checked={bot}
              onChange={(event) => setBot(event.target.checked)}
            />

            <p className="feedback-note">{copy.note}</p>
            {error ? <p className="save-message feedback-error" role="alert">{error}</p> : null}

            <div className="save-actions">
              <button className="begin-button" type="submit" disabled={status === "sending"}>
                {status === "sending" ? copy.sending : copy.send}
              </button>
              <button className="begin-button" type="button" onClick={onClose}>
                {copy.close}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
