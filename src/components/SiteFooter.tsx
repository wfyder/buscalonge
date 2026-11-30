import Link from "next/link";
import { SITE_CONTENT } from "@/config/site-content";

export function SiteFooter() {
  return (
    <footer className="bg-[#020202] pb-[env(safe-area-inset-bottom,0px)] text-[#B3B3AA]">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-lg text-[#D7DC04]">
              {SITE_CONTENT.title}
            </p>
            <p className="mt-2 text-sm text-[#FAFAFA]">
              Equipe: {SITE_CONTENT.footer.team.slice(0, -1).join(", ")} e{" "}
              {SITE_CONTENT.footer.team[SITE_CONTENT.footer.team.length - 1]}
            </p>
            <p className="mt-1 text-sm text-[#B3B3AA]">
              {SITE_CONTENT.footer.agency} · {SITE_CONTENT.footer.course}
            </p>
          </div>

          <nav
            aria-label="Acesso da equipe"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#84847c]"
          >
            <Link
              href="/telao"
              className="pressable inline-flex min-h-[40px] items-center underline-offset-4 transition-colors duration-150 hover:text-[#FAFAFA] hover:underline"
            >
              Modo Telão
            </Link>
            <Link
              href="/admin"
              className="pressable inline-flex min-h-[40px] items-center underline-offset-4 transition-colors duration-150 hover:text-[#FAFAFA] hover:underline"
            >
              Moderação e QR Codes
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
