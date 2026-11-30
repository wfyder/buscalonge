"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  BarChart3,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { QR_ORIGINS, SITE_CONTENT } from "@/config/site-content";
import {
  formatStoryCount,
  formatStoryDate,
  formatVisitCount,
  getRelationLabel,
  sanitizeOrigin,
} from "@/lib/format";
import type { StorageMode, Story, VisitStats } from "@/lib/types";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
}

type AdminTab = "moderacao" | "visitas" | "qrcodes";
type StoryFilter = "all" | "visible" | "hidden";

function HoldDeleteButton({
  onConfirm,
  disabled,
}: {
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  const cancelHold = useCallback(() => {
    setHolding(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startHold = useCallback(() => {
    if (disabled) return;
    cancelHold();
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      timerRef.current = null;
      onConfirm();
    }, 1200);
  }, [cancelHold, disabled, onConfirm]);

  useEffect(() => cancelHold, [cancelHold]);

  return (
    <button
      type="button"
      disabled={disabled}
      data-holding={holding}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          cancelHold();
        }
      }}
      title="Segure por 1,2s para apagar permanentemente"
      className="pressable hold-delete-btn relative inline-flex min-h-[42px] items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-[#FE2F03]/45 bg-[#FE2F03]/10 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45"
    >
      <span
        aria-hidden="true"
        className="hold-delete-overlay pointer-events-none absolute inset-0 bg-[#FE2F03]"
      />
      <Trash2 className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
      <span className="relative z-10">
        {holding ? "Segurando..." : "Segure para apagar"}
      </span>
    </button>
  );
}

export function AdminDashboard({ initialAuthenticated }: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("moderacao");
  const [loadingData, setLoadingData] = useState(false);
  const [stories, setStories] = useState<Story[]>([]);
  const [visits, setVisits] = useState<VisitStats>({ total: 0, byOrigin: [] });
  const [storageMode, setStorageMode] = useState<StorageMode>("local");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [storyFilter, setStoryFilter] = useState<StoryFilter>("all");

  const [baseUrl, setBaseUrl] = useState("https://buscar-longe-lugares-perto.vercel.app");
  const [customOrigin, setCustomOrigin] = useState("");
  const [qrPreviews, setQrPreviews] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const response = await fetch("/api/admin/stories", { cache: "no-store" });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      const payload = (await response.json()) as {
        stories?: Story[];
        visits?: VisitStats;
        storageMode?: StorageMode;
        error?: string;
      };
      if (!response.ok) {
        toast.error(payload.error || "Erro ao carregar painel.");
        return;
      }
      setStories(payload.stories ?? []);
      setVisits(payload.visits ?? { total: 0, byOrigin: [] });
      setStorageMode(payload.storageMode ?? "local");
    } catch {
      toast.error("Erro de rede ao carregar moderação.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void loadData();
    }
  }, [authenticated, loadData]);

  const cleanBaseUrl = useMemo(
    () => baseUrl.trim().replace(/\/+$/, ""),
    [baseUrl]
  );

  const allQrOrigins = useMemo(() => {
    const cleanedCustom = sanitizeOrigin(customOrigin);
    if (
      customOrigin.trim() &&
      cleanedCustom !== "direto" &&
      !QR_ORIGINS.some((o) => o.slug === cleanedCustom)
    ) {
      return [
        ...QR_ORIGINS,
        {
          slug: cleanedCustom,
          label: `Personalizado (${cleanedCustom})`,
          description: "Origem personalizada criada no painel",
        },
      ];
    }
    return QR_ORIGINS;
  }, [customOrigin]);

  useEffect(() => {
    if (!authenticated || tab !== "qrcodes" || !cleanBaseUrl) return;
    let cancelled = false;

    const buildPreviews = async () => {
      const entries: Record<string, string> = {};
      for (const item of allQrOrigins) {
        try {
          const target = `${cleanBaseUrl}/r/${item.slug}`;
          entries[item.slug] = await QRCode.toDataURL(target, {
            errorCorrectionLevel: "H",
            margin: 3,
            width: 320,
            color: { dark: "#020202", light: "#FFFFFF" },
          });
        } catch {
          // ignora URL parcial durante digitação
        }
      }
      if (!cancelled) {
        setQrPreviews(entries);
      }
    };

    void buildPreviews();
    return () => {
      cancelled = true;
    };
  }, [authenticated, tab, cleanBaseUrl, allQrOrigins]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password.trim()) return;
    setLoginLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(payload.error || "Senha incorreta.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      toast.success("Painel desbloqueado.");
    } catch {
      toast.error("Falha de conexão ao entrar.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
    setStories([]);
  };

  const toggleHidden = async (story: Story) => {
    setBusyId(story.id);
    try {
      const res = await fetch(`/api/admin/stories/${story.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_hidden: !story.is_hidden }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        story?: Story;
        error?: string;
      };
      if (!res.ok || !payload.story) {
        toast.error(payload.error || "Não foi possível atualizar.");
        return;
      }
      setStories((prev) =>
        prev.map((item) => (item.id === story.id ? payload.story! : item))
      );
      toast.success(
        payload.story.is_hidden
          ? "História ocultada do mural público."
          : "História reexibida no mural."
      );
    } catch {
      toast.error("Erro ao atualizar status da história.");
    } finally {
      setBusyId(null);
    }
  };

  const permanentlyDelete = async (story: Story) => {
    setBusyId(story.id);
    try {
      const res = await fetch(`/api/admin/stories/${story.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(payload.error || "Não foi possível apagar.");
        return;
      }
      setStories((prev) => prev.filter((item) => item.id !== story.id));
      toast.success("História apagada permanentemente.");
    } catch {
      toast.error("Erro ao apagar história.");
    } finally {
      setBusyId(null);
    }
  };

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((story) => {
      if (storyFilter === "visible" && story.is_hidden) return false;
      if (storyFilter === "hidden" && !story.is_hidden) return false;
      if (!q) return true;
      return (
        story.content.toLowerCase().includes(q) ||
        (story.author_name ?? "anônimo").toLowerCase().includes(q) ||
        (story.city ?? "").toLowerCase().includes(q) ||
        story.origin.toLowerCase().includes(q)
      );
    });
  }, [stories, storyFilter, query]);

  const visibleCount = useMemo(
    () => stories.filter((s) => !s.is_hidden).length,
    [stories]
  );
  const hiddenCount = stories.length - visibleCount;

  if (!authenticated) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#020202] px-5 py-10">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#131311] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm text-[#D7DC04]">
              {SITE_CONTENT.brandLabel}
            </span>
            <Link
              href="/"
              className="pressable inline-flex items-center gap-1.5 text-xs text-[#B3B3AA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar ao site
            </Link>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D7DC04]/15 text-[#D7DC04]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#FAFAFA]">
                Painel de moderação
              </h1>
              <p className="text-sm text-[#B3B3AA]">{SITE_CONTENT.title}</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#FAFAFA]"
              >
                Senha da equipe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha do painel"
                className="mt-2 min-h-[50px] w-full rounded-xl border border-white/15 bg-[#020202] px-4 text-base text-[#FAFAFA] placeholder:text-[#84847c] focus:border-[#D7DC04] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="pressable hover-yellow inline-flex min-h-[52px] w-full items-center justify-center rounded-xl bg-[#D7DC04] px-5 py-3 text-base font-bold text-[#020202] disabled:opacity-60"
            >
              {loginLoading ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const maxVisitCount = Math.max(1, ...visits.byOrigin.map((v) => v.count));

  return (
    <div className="min-h-[100svh] bg-[#020202] pb-[max(2rem,env(safe-area-inset-bottom,0px))] text-[#FAFAFA]">
      {/* Topo */}
      <header className="border-b border-white/12 bg-[#0C0C0B]">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="pressable hover-ghost flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#131311] text-white"
              aria-label="Voltar ao site público"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold text-[#D7DC04] sm:text-2xl">
                  Moderação & QR Codes
                </h1>
                <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-[#B3B3AA]">
                  {storageMode === "supabase" ? "Supabase" : "Modo local"}
                </span>
              </div>
              <p className="text-xs text-[#B3B3AA]">{SITE_CONTENT.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loadingData}
              className="pressable hover-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#131311] px-3.5 text-xs font-medium text-[#FAFAFA]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Atualizar</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="pressable hover-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#131311] px-3.5 text-xs font-medium text-[#B3B3AA]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Abas */}
        <div className="mx-auto flex w-full max-w-5xl gap-2 overflow-x-auto px-5 pb-3 sm:px-8">
          {(
            [
              { id: "moderacao", label: "Moderação", icon: ShieldCheck },
              { id: "visitas", label: "Visitas por origem", icon: BarChart3 },
              { id: "qrcodes", label: "QR Codes (SVG/PNG)", icon: QrCode },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`pressable inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${
                  active
                    ? "border-[#D7DC04] bg-[#D7DC04] text-[#020202]"
                    : "hover-ghost border-white/12 bg-[#131311] text-[#B3B3AA]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
        {tab === "moderacao" && (
          <div className="space-y-6">
            {/* Resumo */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/12 bg-[#131311] p-4">
                <p className="text-xs text-[#B3B3AA]">Total</p>
                <p className="font-display mt-1 text-2xl font-bold text-[#FAFAFA] tabular-nums">
                  {stories.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#D7DC04]/30 bg-[#131311] p-4">
                <p className="text-xs text-[#B3B3AA]">No ar</p>
                <p className="font-display mt-1 text-2xl font-bold text-[#D7DC04] tabular-nums">
                  {visibleCount}
                </p>
              </div>
              <div className="rounded-2xl border border-white/12 bg-[#131311] p-4">
                <p className="text-xs text-[#B3B3AA]">Ocultas</p>
                <p className="font-display mt-1 text-2xl font-bold text-[#FE2F03] tabular-nums">
                  {hiddenCount}
                </p>
              </div>
            </div>

            {/* Busca + Filtros */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#84847c]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por texto, nome, cidade ou origem..."
                  className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#131311] pr-4 pl-10 text-base text-[#FAFAFA] placeholder:text-[#84847c] focus:border-[#D7DC04] focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                {(
                  [
                    { id: "all", label: "Todas" },
                    { id: "visible", label: "Visíveis" },
                    { id: "hidden", label: "Ocultas" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStoryFilter(item.id)}
                    className={`pressable min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold ${
                      storyFilter === item.id
                        ? "border-[#D7DC04] bg-[#D7DC04]/15 text-[#D7DC04]"
                        : "hover-ghost border-white/12 bg-[#131311] text-[#B3B3AA]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista */}
            {filteredStories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#0C0C0B] p-8 text-center text-sm text-[#B3B3AA]">
                Nenhuma história encontrada para este filtro.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredStories.map((story) => {
                  const busy = busyId === story.id;
                  return (
                    <article
                      key={story.id}
                      className={`rounded-2xl border p-5 ${
                        story.is_hidden
                          ? "border-[#FE2F03]/40 bg-[#131311]/60 opacity-80"
                          : "border-white/12 bg-[#131311]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-semibold ${
                              story.relation_type === "minha_familia"
                                ? "bg-[#D7DC04]/15 text-[#D7DC04]"
                                : "bg-[#D47CE3]/15 text-[#D47CE3]"
                            }`}
                          >
                            {getRelationLabel(story.relation_type)}
                          </span>
                          <span className="rounded-full border border-white/12 px-2 py-0.5 text-[#B3B3AA]">
                            origem: {story.origin}
                          </span>
                          {story.is_hidden && (
                            <span className="rounded-full bg-[#FE2F03] px-2.5 py-0.5 font-semibold text-white">
                              Oculta
                            </span>
                          )}
                        </div>
                        <time
                          dateTime={story.created_at}
                          className="text-[#84847c] tabular-nums"
                        >
                          {formatStoryDate(story.created_at)}
                        </time>
                      </div>

                      <p className="prose-measure mt-3 whitespace-pre-line text-base leading-relaxed text-[#FAFAFA]">
                        {story.content}
                      </p>

                      <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-[#B3B3AA]">
                          <strong className="text-[#FAFAFA]">
                            {story.author_name || "Anônimo"}
                          </strong>
                          {story.city ? ` · ${story.city}` : ""}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void toggleHidden(story)}
                            className="pressable hover-ghost inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#0C0C0B] px-3.5 text-xs font-semibold text-[#FAFAFA] disabled:opacity-45"
                          >
                            {story.is_hidden ? (
                              <>
                                <Eye className="h-3.5 w-3.5 text-[#D7DC04]" aria-hidden="true" />
                                <span>Reexibir</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5 text-[#B3B3AA]" aria-hidden="true" />
                                <span>Ocultar</span>
                              </>
                            )}
                          </button>

                          <HoldDeleteButton
                            disabled={busy}
                            onConfirm={() => void permanentlyDelete(story)}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "visitas" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/12 bg-[#131311] p-6">
              <p className="text-sm text-[#B3B3AA]">Total de visitas registradas</p>
              <p className="font-display mt-1 text-4xl font-bold text-[#D7DC04] tabular-nums">
                {formatVisitCount(visits.total)}
              </p>
              <p className="mt-1 text-xs text-[#84847c]">
                E {formatStoryCount(stories.length)} enviadas até agora.
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#131311] p-6">
              <h2 className="font-display text-xl font-bold text-[#FAFAFA]">
                Acessos por origem do QR Code
              </h2>

              {visits.byOrigin.length === 0 ? (
                <p className="mt-4 text-sm text-[#B3B3AA]">
                  Nenhuma visita registrada ainda.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {visits.byOrigin.map((item) => {
                    const pct = Math.round((item.count / maxVisitCount) * 100);
                    return (
                      <div key={item.origin} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-[#FAFAFA]">
                            ?origem={item.origin}
                          </span>
                          <span className="font-semibold text-[#D7DC04] tabular-nums">
                            {formatVisitCount(item.count)}
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#D7DC04]"
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "qrcodes" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/12 bg-[#131311] p-5 sm:p-6">
              <h2 className="font-display text-xl font-bold text-[#D7DC04]">
                Gerador oficial em SVG e PNG (1200×1200 px)
              </h2>
              <p className="prose-measure mt-1.5 text-sm text-[#B3B3AA]">
                Todos os QR Codes apontam para{" "}
                <code className="rounded bg-black/50 px-1.5 py-0.5 text-[#FAFAFA]">
                  /r/&lt;origem&gt;
                </code>
                . Se o endereço mudar depois, basta definir{" "}
                <code className="rounded bg-black/50 px-1.5 py-0.5 text-[#FAFAFA]">
                  REDIRECT_TARGET_URL
                </code>{" "}
                na Vercel que os impressos continuam funcionando.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="qr-base-url"
                    className="block text-xs font-semibold tracking-wide text-[#FAFAFA] uppercase"
                  >
                    Endereço público do site (Vercel)
                  </label>
                  <input
                    id="qr-base-url"
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#020202] px-3.5 text-base text-[#FAFAFA] focus:border-[#D7DC04] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qr-custom-origin"
                    className="block text-xs font-semibold tracking-wide text-[#FAFAFA] uppercase"
                  >
                    Adicionar origem personalizada (opcional)
                  </label>
                  <input
                    id="qr-custom-origin"
                    type="text"
                    value={customOrigin}
                    onChange={(e) => setCustomOrigin(e.target.value)}
                    placeholder="Ex.: cartaz-ufba"
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-white/15 bg-[#020202] px-3.5 text-base text-[#FAFAFA] placeholder:text-[#84847c] focus:border-[#D7DC04] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allQrOrigins.map((item) => {
                const targetUrl = `${cleanBaseUrl}/r/${item.slug}`;
                const svgHref = `/api/admin/qr?url=${encodeURIComponent(targetUrl)}&format=svg&name=${encodeURIComponent(item.slug)}`;
                const pngHref = `/api/admin/qr?url=${encodeURIComponent(targetUrl)}&format=png&name=${encodeURIComponent(item.slug)}`;
                const preview = qrPreviews[item.slug];

                return (
                  <div
                    key={item.slug}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#131311] p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#FAFAFA]">
                          {item.label}
                        </h3>
                        <span className="rounded-full bg-[#D7DC04]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#D7DC04]">
                          {item.slug}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#B3B3AA]">{item.description}</p>

                      <div className="mt-4 flex aspect-square items-center justify-center rounded-xl bg-white p-3">
                        {preview ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={preview}
                            alt={`QR Code ${item.label}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-black/60">Gerando...</span>
                        )}
                      </div>

                      <p className="mt-2.5 truncate text-[11px] text-[#84847c]">
                        {targetUrl}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <a
                        href={svgHref}
                        download={`qrcode-${item.slug}.svg`}
                        className="pressable hover-ghost inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0C0C0B] px-3 text-xs font-semibold text-[#FAFAFA]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#D7DC04]" aria-hidden="true" />
                        <span>SVG</span>
                      </a>
                      <a
                        href={pngHref}
                        download={`qrcode-${item.slug}.png`}
                        className="pressable hover-yellow inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#D7DC04] px-3 text-xs font-bold text-[#020202]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>PNG 1200px</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
