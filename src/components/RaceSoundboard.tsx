import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Megaphone, Music2, Shuffle, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import type { CheerClipId } from '../audio/soundEffects';
import type { GameStatus } from '../types/game';
import { useI18n } from '../contexts/I18nContext';

export interface CheerTriggerEvent {
  id: number;
  maneuver: 'jump' | 'slide';
  clipId: CheerClipId;
  obstacleId?: string;
  combo?: number;
}

export const CHEER_CLIP_ORDER: CheerClipId[] = ['roar', 'clap', 'horn', 'vuvuzela', 'anthem'];

interface ClipMeta {
  id: CheerClipId;
  durationLabel: string;
  accentBorder: string;
  accentGlow: string;
  accentText: string;
  icon: React.ReactNode;
}

const CLIP_STYLE_META: ClipMeta[] = [
  {
    id: 'roar',
    durationLabel: '0.5s',
    accentBorder: 'border-amber-400/80',
    accentGlow: 'bg-amber-500/15',
    accentText: 'text-amber-300',
    icon: <Flame size={15} className="shrink-0" />,
  },
  {
    id: 'clap',
    durationLabel: '0.4s',
    accentBorder: 'border-emerald-400/80',
    accentGlow: 'bg-emerald-500/15',
    accentText: 'text-emerald-300',
    icon: <Zap size={15} className="shrink-0" />,
  },
  {
    id: 'horn',
    durationLabel: '0.5s',
    accentBorder: 'border-rose-400/80',
    accentGlow: 'bg-rose-500/15',
    accentText: 'text-rose-300',
    icon: <Megaphone size={15} className="shrink-0" />,
  },
  {
    id: 'vuvuzela',
    durationLabel: '0.4s',
    accentBorder: 'border-sky-400/80',
    accentGlow: 'bg-sky-500/15',
    accentText: 'text-sky-300',
    icon: <Music2 size={15} className="shrink-0" />,
  },
  {
    id: 'anthem',
    durationLabel: '0.5s',
    accentBorder: 'border-yellow-300/85',
    accentGlow: 'bg-yellow-400/15',
    accentText: 'text-yellow-200',
    icon: <Trophy size={15} className="shrink-0" />,
  },
];

interface RaceSoundboardProps {
  status: GameStatus;
  soundEnabled: boolean;
  lastManeuverEvent: CheerTriggerEvent | null;
  autoCheerEnabled: boolean;
  onToggleAutoCheer: () => void;
  selectedClipMode: CheerClipId | 'rotate';
  onSelectClipMode: (mode: CheerClipId | 'rotate') => void;
  onManualTrigger: (clipId: CheerClipId) => void;
  cheerCount: number;
  maneuverCombo?: number;
}

export const RaceSoundboard: React.FC<RaceSoundboardProps> = ({
  status,
  soundEnabled,
  lastManeuverEvent,
  autoCheerEnabled,
  onToggleAutoCheer,
  selectedClipMode,
  onSelectClipMode,
  onManualTrigger,
  cheerCount,
  maneuverCombo = 0,
}) => {
  const { lang } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const langCode = (lang || 'pt').slice(0, 2);

  const [activeClipId, setActiveClipId] = useState<CheerClipId | null>(null);
  const [pulseNonce, setPulseNonce] = useState<number>(0);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const labels = useMemo(() => {
    if (langCode === 'pt') {
      return {
        title: 'Claque da Pista',
        subtitleIdle: '5 clipes curtos · disparam ao saltar ou deslizar',
        autoOn: 'Auto On',
        autoOff: 'Auto Off',
        mixAll: 'Mix 5',
        mixTooltip: 'Alternar automaticamente entre os 5 clipes nos obstáculos',
        autoTooltip: 'Ativar ou silenciar aplausos automáticos nas manobras',
        jumpCleared: 'Salto limpo',
        slideCleared: 'Deslize limpo',
        cheersUnit: cheerCount === 1 ? 'aplauso' : 'aplausos',
        mutedHint: 'Som principal silenciado',
        clips: {
          roar: 'Rugido Arena',
          clap: 'Palmas Nitro',
          horn: 'Buzina Real',
          vuvuzela: 'Vuvuzela',
          anthem: 'Coro do Rei',
        },
      };
    }
    if (langCode === 'es') {
      return {
        title: 'Sonidos de Grada',
        subtitleIdle: '5 clips cortos · suenan al saltar o deslizar',
        autoOn: 'Auto On',
        autoOff: 'Auto Off',
        mixAll: 'Mix 5',
        mixTooltip: 'Rotar automáticamente los 5 clips al esquivar obstáculos',
        autoTooltip: 'Activar o silenciar aplausos automáticos en maniobras',
        jumpCleared: 'Salto limpio',
        slideCleared: 'Deslizamiento limpio',
        cheersUnit: cheerCount === 1 ? 'ovación' : 'ovaciones',
        mutedHint: 'Audio principal silenciado',
        clips: {
          roar: 'Rugido Arena',
          clap: 'Palmas Nitro',
          horn: 'Bocina Real',
          vuvuzela: 'Vuvuzela',
          anthem: 'Coro del Rey',
        },
      };
    }
    if (langCode === 'fr') {
      return {
        title: 'Ambiance Stade',
        subtitleIdle: '5 clips courts · déclenchés sur saut ou glissade',
        autoOn: 'Auto On',
        autoOff: 'Auto Off',
        mixAll: 'Mix 5',
        mixTooltip: 'Alterner automatiquement les 5 clips sur les obstacles',
        autoTooltip: 'Activer ou couper les encouragements automatiques',
        jumpCleared: 'Saut réussi',
        slideCleared: 'Glissade réussie',
        cheersUnit: cheerCount === 1 ? 'ovation' : 'ovations',
        mutedHint: 'Son principal coupé',
        clips: {
          roar: 'Rugissement',
          clap: 'Ovation',
          horn: "Corne d'Air",
          vuvuzela: 'Vuvuzela',
          anthem: 'Chant Royal',
        },
      };
    }
    return {
      title: 'Race Soundboard',
      subtitleIdle: '5 cheering clips · triggers on jump & slide clears',
      autoOn: 'Auto On',
      autoOff: 'Auto Off',
      mixAll: 'Mix 5',
      mixTooltip: 'Cycle automatically across all 5 cheering clips on obstacle clears',
      autoTooltip: 'Toggle automatic crowd cheers on successful obstacle maneuvers',
      jumpCleared: 'Jump clear',
      slideCleared: 'Slide clear',
      cheersUnit: cheerCount === 1 ? 'cheer' : 'cheers',
      mutedHint: 'Master audio muted',
      clips: {
        roar: 'Arena Roar',
        clap: 'Thunder Claps',
        horn: 'Airhorn Blast',
        vuvuzela: 'Luanda Brass',
        anthem: 'Victory Chant',
      },
    };
  }, [langCode, cheerCount]);

  const triggerHighlight = (clipId: CheerClipId) => {
    if (pulseTimerRef.current) {
      clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    setActiveClipId(clipId);
    setPulseNonce((n) => n + 1);
    pulseTimerRef.current = setTimeout(() => {
      setActiveClipId(null);
      pulseTimerRef.current = null;
    }, 520);
  };

  useEffect(() => {
    if (!lastManeuverEvent) return;
    triggerHighlight(lastManeuverEvent.clipId);
  }, [lastManeuverEvent]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) {
        clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const handlePadClick = (clipId: CheerClipId) => {
    triggerHighlight(clipId);
    onManualTrigger(clipId);
  };

  const activeClipLabel = lastManeuverEvent ? labels.clips[lastManeuverEvent.clipId] : null;
  const maneuverText = lastManeuverEvent
    ? lastManeuverEvent.maneuver === 'jump'
      ? labels.jumpCleared
      : labels.slideCleared
    : null;

  return (
    <section
      aria-label={labels.title}
      data-testid="race-soundboard"
      className="w-full game-panel rounded-2xl p-4 flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-zinc-100 leading-tight truncate">
            {labels.title}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 truncate tabular-nums">
            {!soundEnabled ? (
              labels.mutedHint
            ) : lastManeuverEvent && status === 'running' ? (
              <>
                <span className="text-amber-300 font-medium">{maneuverText}</span>
                {maneuverCombo >= 2 && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-emerald-300 font-semibold">
                      Combo {maneuverCombo}x · Dash+
                    </span>
                  </>
                )}
                <span aria-hidden="true"> · </span>
                <span>{activeClipLabel}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {cheerCount} {labels.cheersUnit}
                </span>
              </>
            ) : cheerCount > 0 ? (
              <>
                <span>{labels.subtitleIdle}</span>
                <span aria-hidden="true"> · </span>
                <span>
                  {cheerCount} {labels.cheersUnit}
                </span>
              </>
            ) : (
              labels.subtitleIdle
            )}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectClipMode('rotate')}
            title={labels.mixTooltip}
            aria-pressed={selectedClipMode === 'rotate'}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              selectedClipMode === 'rotate'
                ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                : 'bg-zinc-900/80 border-zinc-700/80 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            <Shuffle size={13} className="shrink-0" />
            <span>{labels.mixAll}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoCheer}
            title={labels.autoTooltip}
            aria-pressed={autoCheerEnabled}
            data-testid="soundboard-auto-toggle"
            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              autoCheerEnabled && soundEnabled
                ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-200'
                : 'bg-zinc-900/80 border-zinc-700/80 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {autoCheerEnabled && soundEnabled ? (
              <Volume2 size={14} className="shrink-0" />
            ) : (
              <VolumeX size={14} className="shrink-0" />
            )}
            <span>{autoCheerEnabled ? labels.autoOn : labels.autoOff}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {CLIP_STYLE_META.map((clip, idx) => {
          const isBursting = activeClipId === clip.id;
          const isPinned = selectedClipMode === clip.id;
          return (
            <motion.button
              key={clip.id}
              type="button"
              data-testid={`soundboard-clip-${clip.id}`}
              onClick={() => handlePadClick(clip.id)}
              aria-pressed={isPinned}
              animate={
                isBursting && !shouldReduceMotion
                  ? { scale: [1, 1.045, 1] }
                  : { scale: 1 }
              }
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`relative min-h-[52px] px-3 py-2 rounded-xl border text-left flex flex-col justify-between gap-1 cursor-pointer transition-colors overflow-hidden ${
                isBursting
                  ? `${clip.accentBorder} ${clip.accentGlow} text-zinc-50`
                  : isPinned
                  ? `${clip.accentBorder} bg-zinc-900/95 text-zinc-100`
                  : 'border-zinc-700/70 bg-zinc-900/75 hover:border-zinc-500 text-zinc-200'
              } ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
            >
              {isBursting && !shouldReduceMotion && (
                <motion.span
                  key={`burst-${clip.id}-${pulseNonce}`}
                  aria-hidden="true"
                  initial={{ opacity: 0.55, scale: 0.92 }}
                  animate={{ opacity: 0, scale: 1.08 }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  className={`pointer-events-none absolute inset-0 rounded-xl ${clip.accentGlow}`}
                />
              )}

              <div className="relative flex items-center justify-between gap-1.5 w-full">
                <span className={isBursting || isPinned ? clip.accentText : 'text-zinc-300'}>
                  {clip.icon}
                </span>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                  {clip.durationLabel}
                </span>
              </div>

              <span className="relative text-xs font-semibold leading-tight truncate w-full">
                {labels.clips[clip.id]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
