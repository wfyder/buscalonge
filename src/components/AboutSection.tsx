import { SITE_CONTENT } from "@/config/site-content";

export function AboutSection() {
  return (
    <section
      id="sobre"
      aria-labelledby="sobre-titulo"
      className="border-b border-black/15 bg-[#FE2F03] text-white"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-8 flex items-center justify-between text-xs font-medium tracking-wide text-white/90 sm:text-sm">
          <span className="font-display text-black">{SITE_CONTENT.brandLabel}</span>
          <span className="font-display tabular-nums text-black">
            {SITE_CONTENT.aboutSectionNumber}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <h2
              id="sobre-titulo"
              className="font-display text-[clamp(2rem,7vw,3.3rem)] leading-[0.98] font-bold text-white"
            >
              <span className="text-white">QUÃO </span>
              <span className="text-[#D7DC04]">LONGE </span>
              <span className="text-white">VOCÊ JÁ FOI PARA </span>
              <span className="text-[#D7DC04]">ESTAR PERTO?</span>
            </h2>
          </div>

          <div className="prose-measure space-y-4 text-lg leading-relaxed text-white sm:text-xl md:col-span-6">
            {SITE_CONTENT.aboutParagraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? "font-medium" : "text-white/95"}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
