"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, RotateCcw, RotateCw } from "lucide-react";

interface PodcastPlayerProps {
  audioUrl: string;
  episodeTitle: string;
  durationSeconds: number;
  waveform: number[];
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2] as const;

function formatClock(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "00:00";
  const sec = Math.floor(totalSeconds);
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function PodcastPlayer({
  audioUrl,
  episodeTitle,
  durationSeconds,
  waveform,
}: PodcastPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationSeconds);
  const [speedIndex, setSpeedIndex] = useState(0);

  const playbackRate = SPEED_OPTIONS[speedIndex];
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  const seekToRatio = useCallback(
    (ratio: number) => {
      const clamped = Math.min(1, Math.max(0, ratio));
      const target = clamped * duration;
      setCurrentTime(target);
      if (audioRef.current) {
        audioRef.current.currentTime = target;
      }
    },
    [duration]
  );

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const audio = audioRef.current;
      const base = audio ? audio.currentTime : currentTime;
      const next = Math.min(duration, Math.max(0, base + deltaSeconds));
      setCurrentTime(next);
      if (audio) {
        audio.currentTime = next;
      }
    },
    [currentTime, duration]
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        // navegador bloqueou ou rede interrompeu
      }
    } else {
      audio.pause();
    }
  }, []);

  const cycleSpeed = () => {
    const nextIdx = (speedIndex + 1) % SPEED_OPTIONS.length;
    setSpeedIndex(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEED_OPTIONS[nextIdx];
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: episodeTitle,
      artist: "Agência Encruza",
      album: "Buscar longe, lugares perto",
      artwork: [
        {
          src: "/editorial/equipe-encruza.webp",
          sizes: "1400x788",
          type: "image/webp",
        },
      ],
    });

    navigator.mediaSession.setActionHandler("play", () => {
      void audioRef.current?.play();
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      audioRef.current?.pause();
    });
    navigator.mediaSession.setActionHandler("seekbackward", () => seekBy(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => seekBy(15));
  }, [episodeTitle, seekBy]);

  const ratioFromPointer = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return (clientX - rect.left) / rect.width;
  };

  return (
    <div className="flex flex-1 flex-col justify-between bg-[#0B0B0A] p-5 sm:p-6">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => {
          if (!isDraggingRef.current) {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Cabeçalho do episódio */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#D7DC04] uppercase">
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Podcast · MesaCast</span>
          </span>
          <h3 className="font-display mt-2 text-2xl leading-tight font-bold text-[#FAFAFA] sm:text-3xl">
            {episodeTitle}
          </h3>
        </div>

        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`Velocidade de reprodução ${playbackRate}x`}
          className="pressable hover-ghost min-h-[36px] shrink-0 rounded-full border border-white/15 bg-[#131311] px-3 text-xs font-semibold text-[#FAFAFA] tabular-nums"
        >
          {playbackRate}x
        </button>
      </div>

      {/* Forma de onda interativa */}
      <div className="my-6">
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            isDraggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            seekToRatio(ratioFromPointer(e.clientX));
          }}
          onPointerMove={(e) => {
            if (!isDraggingRef.current) return;
            seekToRatio(ratioFromPointer(e.clientX));
          }}
          onPointerUp={() => {
            isDraggingRef.current = false;
          }}
          onPointerCancel={() => {
            isDraggingRef.current = false;
          }}
          style={{ touchAction: "none" }}
          className="relative flex h-20 cursor-pointer items-center gap-[3px] select-none sm:gap-1"
        >
          {waveform.map((peak, idx) => {
            const barRatio = (idx + 0.5) / waveform.length;
            const passed = barRatio <= progress;
            return (
              <span
                key={idx}
                aria-hidden="true"
                className={`flex-1 rounded-full transition-colors duration-150 ${
                  passed ? "bg-[#D7DC04]" : "bg-white/20"
                }`}
                style={{ height: `${Math.round(peak * 100)}%` }}
              />
            );
          })}

          {/* Range invisível acessível por teclado/leitor de tela */}
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            step={1}
            value={Math.floor(currentTime)}
            aria-label={`Progresso do episódio ${episodeTitle}`}
            onChange={(e) => seekToRatio(Number(e.target.value) / Math.max(1, duration))}
            className="sr-only"
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-[#B3B3AA] tabular-nums">
          <span>{formatClock(currentTime)}</span>
          <span>{formatClock(duration)}</span>
        </div>
      </div>

      {/* Controles principais */}
      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={isPlaying ? "Pausar podcast" : "Ouvir podcast"}
            className="pressable hover-yellow inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#D7DC04] text-[#020202]"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => seekBy(-15)}
            aria-label="Voltar 15 segundos"
            className="pressable hover-ghost inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/15 bg-[#131311] px-3 text-xs font-semibold text-[#FAFAFA] tabular-nums"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>15s</span>
          </button>

          <button
            type="button"
            onClick={() => seekBy(15)}
            aria-label="Avançar 15 segundos"
            className="pressable hover-ghost inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/15 bg-[#131311] px-3 text-xs font-semibold text-[#FAFAFA] tabular-nums"
          >
            <span>15s</span>
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <span className="text-xs font-medium text-[#B3B3AA]">
          {isPlaying ? "Tocando agora" : "Toque para ouvir"}
        </span>
      </div>
    </div>
  );
}
