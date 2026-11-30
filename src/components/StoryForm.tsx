"use client";

import { useState } from "react";
import { Check, CheckCircle2, HeartHandshake, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { SITE_CONTENT } from "@/config/site-content";
import type { RelationType, Story } from "@/lib/types";

interface StoryFormProps {
  origin: string;
  onSubmitted: (story: Story) => void;
}

export function StoryForm({ origin, onSubmitted }: StoryFormProps) {
  const [relationType, setRelationType] = useState<RelationType | null>(null);
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [city, setCity] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submittedStory, setSubmittedStory] = useState<Story | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const maxChars = SITE_CONTENT.form.maxChars;
  const charCount = content.length;

  const resetForAnother = () => {
    setSubmittedStory(null);
    setRelationType(null);
    setContent("");
    setAuthorName("");
    setAnonymous(false);
    setCity("");
    setConsent(false);
    setErrorMsg(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!relationType) {
      setErrorMsg("Escolha se a história é da sua família ou de uma família que você conhece.");
      return;
    }

    const trimmed = content.trim();
    if (!trimmed) {
      setErrorMsg("Escreva a história antes de enviar.");
      return;
    }

    if (trimmed.length > maxChars) {
      setErrorMsg(`O texto ultrapassou o limite de ${maxChars} caracteres.`);
      return;
    }

    if (!consent) {
      setErrorMsg("Marque a autorização para exibir esta história no site.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relation_type: relationType,
          content: trimmed,
          author_name: anonymous ? "" : authorName.trim(),
          anonymous,
          city: city.trim(),
          consent,
          origin,
          website,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        story?: Story;
        error?: string;
      };

      if (!response.ok || !payload.story) {
        const message = payload.error || "Não foi possível enviar sua história agora.";
        setErrorMsg(message);
        toast.error(message);
        return;
      }

      onSubmitted(payload.story);
      setSubmittedStory(payload.story);
      toast.success("História publicada no mural!");
    } catch {
      const message = "Sem conexão no momento. Tente enviar novamente.";
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="deixe-sua-historia"
      aria-labelledby="form-titulo"
      className="border-b border-white/12 bg-[#0C0C0B]"
    >
      <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-xs sm:text-sm">
          <span className="font-display text-[#D7DC04]">{SITE_CONTENT.brandLabel}</span>
          <span className="editorial-index font-semibold text-[#B3B3AA]">
            {SITE_CONTENT.formSectionNumber}
          </span>
        </div>

        <h2
          id="form-titulo"
          className="font-display text-[clamp(2rem,8vw,3.2rem)] leading-[1.02] font-bold text-[#FAFAFA]"
        >
          {SITE_CONTENT.form.title}
        </h2>

        <p className="prose-measure mt-3 text-base leading-relaxed text-[#B3B3AA] sm:text-lg">
          {SITE_CONTENT.form.supportText}
        </p>

        {submittedStory ? (
          <div className="mt-8 rounded-2xl border border-[#D7DC04]/45 bg-[#131311] p-6 sm:p-8">
            <div className="flex items-start gap-3.5">
              <CheckCircle2
                className="mt-0.5 h-7 w-7 shrink-0 text-[#D7DC04]"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-display text-2xl font-bold text-[#D7DC04]">
                  {SITE_CONTENT.form.thankYouTitle}
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-[#FAFAFA]">
                  {SITE_CONTENT.form.thankYouBody}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="#mural"
                className="pressable hover-yellow inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#D7DC04] px-5 py-3 text-base font-bold text-[#020202]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Ver no mural abaixo</span>
              </a>
              <button
                type="button"
                onClick={resetForAnother}
                className="pressable hover-ghost inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-base font-medium text-[#FAFAFA]"
              >
                {SITE_CONTENT.form.sendAnotherLabel}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
            {/* Honeypot invisível para humanos */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Site</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {/* Escolha obrigatória */}
            <fieldset>
              <legend className="text-base font-semibold text-[#FAFAFA]">
                {SITE_CONTENT.form.choiceLabel}{" "}
                <span className="text-[#D7DC04]">*</span>
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {SITE_CONTENT.form.choiceOptions.map((option) => {
                  const selected = relationType === option.value;
                  const accentClass =
                    option.value === "minha_familia"
                      ? selected
                        ? "border-[#D7DC04] bg-[#D7DC04]/14 text-[#FAFAFA]"
                        : "border-white/15 bg-[#131311] text-[#FAFAFA]"
                      : selected
                        ? "border-[#D47CE3] bg-[#D47CE3]/14 text-[#FAFAFA]"
                        : "border-white/15 bg-[#131311] text-[#FAFAFA]";

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRelationType(option.value)}
                      aria-pressed={selected}
                      className={`pressable hover-ghost flex min-h-[68px] flex-col items-start justify-center rounded-2xl border p-4 text-left ${accentClass}`}
                    >
                      <span className="flex w-full items-center justify-between gap-2 text-base font-semibold">
                        <span>{option.label}</span>
                        <span
                          className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                            selected
                              ? option.value === "minha_familia"
                                ? "border-[#D7DC04] bg-[#D7DC04]"
                                : "border-[#D47CE3] bg-[#D47CE3]"
                              : "border-white/35"
                          }`}
                        />
                      </span>
                      <span className="mt-1 text-xs text-[#B3B3AA]">{option.hint}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Caixa de texto grande */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="story-content"
                  className="text-base font-semibold text-[#FAFAFA]"
                >
                  {SITE_CONTENT.form.storyLabel}{" "}
                  <span className="text-[#D7DC04]">*</span>
                </label>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    charCount > maxChars - 80 ? "text-[#D7DC04]" : "text-[#B3B3AA]"
                  }`}
                >
                  {charCount}/{maxChars}
                </span>
              </div>

              <textarea
                id="story-content"
                name="content"
                required
                maxLength={maxChars}
                rows={6}
                enterKeyHint="enter"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={SITE_CONTENT.form.storyPlaceholder}
                className="input-field mt-2.5 w-full rounded-2xl border border-white/15 bg-[#131311] p-4 text-base leading-relaxed text-[#FAFAFA] placeholder:text-[#84847c]"
              />
            </div>

            {/* Nome / Anônimo + Cidade */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="story-author"
                  className="block text-base font-semibold text-[#FAFAFA]"
                >
                  {SITE_CONTENT.form.authorLabel}
                </label>
                <input
                  id="story-author"
                  name="author_name"
                  type="text"
                  maxLength={60}
                  disabled={anonymous}
                  enterKeyHint="next"
                  value={anonymous ? "" : authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={
                    anonymous
                      ? "Será publicada como Anônimo"
                      : SITE_CONTENT.form.authorPlaceholder
                  }
                  className="input-field mt-2 min-h-[50px] w-full rounded-xl border border-white/15 bg-[#131311] px-4 text-base text-[#FAFAFA] placeholder:text-[#84847c] disabled:opacity-55"
                />

                <label
                  htmlFor="story-anonymous"
                  className="control-noselect mt-2.5 inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-[#B3B3AA]"
                >
                  <input
                    id="story-anonymous"
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/30 bg-[#080807] transition-[background-color,border-color] duration-150 peer-checked:border-[#D7DC04] peer-checked:bg-[#D7DC04] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D7DC04] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0C0C0B]"
                  >
                    {anonymous && (
                      <Check className="h-3.5 w-3.5 stroke-[3] text-[#020202]" />
                    )}
                  </span>
                  <span>{SITE_CONTENT.form.anonymousToggleLabel}</span>
                </label>
              </div>

              <div>
                <label
                  htmlFor="story-city"
                  className="block text-base font-semibold text-[#FAFAFA]"
                >
                  {SITE_CONTENT.form.cityLabel}
                </label>
                <input
                  id="story-city"
                  name="city"
                  type="text"
                  maxLength={60}
                  enterKeyHint="done"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={SITE_CONTENT.form.cityPlaceholder}
                  className="input-field mt-2 min-h-[50px] w-full rounded-xl border border-white/15 bg-[#131311] px-4 text-base text-[#FAFAFA] placeholder:text-[#84847c]"
                />
              </div>
            </div>

            {/* Checkbox obrigatório de autorização (dark customizado acessível) */}
            <label
              htmlFor="story-consent"
              className={`control-noselect flex min-h-[54px] cursor-pointer items-center gap-3.5 rounded-xl border p-4 transition-[border-color,background-color] duration-150 ${
                consent
                  ? "border-[#D7DC04]/45 bg-[#D7DC04]/8"
                  : "border-white/12 bg-[#131311]"
              }`}
            >
              <input
                id="story-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/30 bg-[#080807] transition-[background-color,border-color] duration-150 peer-checked:border-[#D7DC04] peer-checked:bg-[#D7DC04] peer-focus-visible:ring-2 peer-focus-visible:ring-[#D7DC04] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0C0C0B]"
              >
                {consent && (
                  <Check className="h-3.5 w-3.5 stroke-[3] text-[#020202]" />
                )}
              </span>
              <span className="text-sm leading-snug text-[#FAFAFA] sm:text-base">
                {SITE_CONTENT.form.consentLabel}{" "}
                <span className="text-[#D7DC04]">*</span>
              </span>
            </label>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-[#FE2F03]/60 bg-[#FE2F03]/15 px-4 py-3 text-sm font-medium text-white"
              >
                {errorMsg}
              </p>
            )}

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="pressable hover-yellow inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D7DC04] px-6 py-3.5 text-lg font-bold text-[#020202] disabled:opacity-60"
              >
                <Send className="h-5 w-5" aria-hidden="true" />
                <span>
                  {submitting
                    ? SITE_CONTENT.form.submittingLabel
                    : SITE_CONTENT.form.submitLabel}
                </span>
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-[#B3B3AA] sm:text-sm">
                <HeartHandshake className="h-4 w-4 shrink-0 text-[#D7DC04]" aria-hidden="true" />
                <span>{SITE_CONTENT.form.privacyWarning}</span>
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
