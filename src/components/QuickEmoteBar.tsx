import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { GameStatus, RaceEmoteId } from '../types/game';
import { useI18n } from '../contexts/I18nContext';

export interface EmoteOption {
  id: RaceEmoteId;
  glyph: string;
  keyHint: string;
}

export const RACE_EMOTE_OPTIONS: EmoteOption[] = [
  { id: 'fire', glyph: '🔥', keyHint: '1' },
  { id: 'crown', glyph: '👑', keyHint: '2' },
  { id: 'laugh', glyph: '😂', keyHint: '3' },
  { id: 'bolt', glyph: '⚡', keyHint: '4' },
  { id: 'clap', glyph: '👏', keyHint: '5' },
];

export function getEmoteGlyph(emoteId: RaceEmoteId): string {
  switch (emoteId) {
    case 'fire':
      return '🔥';
    case 'crown':
      return '👑';
    case 'laugh':
      return '😂';
    case 'bolt':
      return '⚡';
    case 'clap':
      return '👏';
  }
}

interface QuickEmoteBarProps {
  status: GameStatus;
  roomConnected: boolean;
  onSendEmote: (emoteId: RaceEmoteId) => void;
  cooldownMs?: number;
}

export const QuickEmoteBar: React.FC<QuickEmoteBarProps> = ({
  status,
  roomConnected,
  onSendEmote,
  cooldownMs = 700,
}) => {
  const { lang } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const langCode = (lang || 'pt').slice(0, 2);

  const [lastSentId, setLastSentId] = useState<RaceEmoteId | null>(null);
  const [onCooldown, setOnCooldown] = useState(false);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const labels = useMemo(() => {
    if (langCode === 'pt') {
      return {
        title: 'Reações Rápidas',
        synced: 'Em direto na sala',
        local: 'Modo local',
        ariaPrefix: 'Enviar reação',
        names: {
          fire: 'Fogo',
          crown: 'Coroa',
          laugh: 'Riso',
          bolt: 'Raio',
          clap: 'Palmas',
        },
      };
    }
    if (langCode === 'es') {
      return {
        title: 'Reacciones Rápidas',
        synced: 'En vivo en sala',
        local: 'Modo local',
        ariaPrefix: 'Enviar reacción',
        names: {
          fire: 'Fuego',
          crown: 'Corona',
          laugh: 'Risa',
          bolt: 'Rayo',
          clap: 'Aplauso',
        },
      };
    }
    if (langCode === 'fr') {
      return {
        title: 'Réactions Rapides',
        synced: 'En direct',
        local: 'Mode local',
        ariaPrefix: 'Envoyer réaction',
        names: {
          fire: 'Feu',
          crown: 'Couronne',
          laugh: 'Rire',
          bolt: 'Éclair',
          clap: 'Bravo',
        },
      };
    }
    return {
      title: 'Quick Reactions',
      synced: 'Live in room',
      local: 'Local preview',
      ariaPrefix: 'Send reaction',
      names: {
        fire: 'Fire',
        crown: 'Crown',
        laugh: 'Laugh',
        bolt: 'Bolt',
        clap: 'Clap',
      },
    };
  }, [langCode]);

  const triggerEmote = (emoteId: RaceEmoteId) => {
    if (onCooldown) return;
    setLastSentId(emoteId);
    setOnCooldown(true);
    onSendEmote(emoteId);

    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = setTimeout(() => {
      setOnCooldown(false);
      setLastSentId(null);
      cooldownTimerRef.current = null;
    }, cooldownMs);
  };

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const triggerEmoteRef = useRef(triggerEmote);
  triggerEmoteRef.current = triggerEmote;

  useEffect(() => {
    if (status !== 'running' && status !== 'starting') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const match = RACE_EMOTE_OPTIONS.find((opt) => opt.keyHint === e.key);
      if (match) {
        triggerEmoteRef.current(match.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  return (
    <div
      data-testid="quick-emote-bar"
      className="w-full max-w-[520px] game-panel rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
    >
      <div className="min-w-0 hidden sm:flex flex-col">
        <span className="text-xs font-bold text-zinc-100 leading-tight truncate">
          {labels.title}
        </span>
        <span className="text-[10px] text-zinc-400 leading-tight truncate">
          {roomConnected ? labels.synced : labels.local} · 1–5
        </span>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto">
        {RACE_EMOTE_OPTIONS.map((opt) => {
          const isActive = lastSentId === opt.id;
          return (
            <motion.button
              key={opt.id}
              type="button"
              data-testid={`quick-emote-btn-${opt.id}`}
              aria-label={`${labels.ariaPrefix}: ${labels.names[opt.id]}`}
              title={`${labels.names[opt.id]} (${opt.keyHint})`}
              disabled={onCooldown}
              onClick={() => triggerEmote(opt.id)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
              className={`relative min-h-[40px] min-w-[44px] flex-1 sm:flex-initial px-2.5 rounded-xl border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-amber-500/25 border-amber-400/80 text-amber-100'
                  : onCooldown
                  ? 'bg-zinc-900/60 border-zinc-800 text-zinc-500 opacity-70 cursor-not-allowed'
                  : 'bg-zinc-900/85 border-zinc-700/80 text-zinc-100 hover:border-amber-400/60 hover:bg-zinc-800/90'
              }`}
            >
              <span className="text-base leading-none" aria-hidden="true">
                {opt.glyph}
              </span>
              <span className="hidden sm:inline text-[9px] font-mono text-zinc-400">
                {opt.keyHint}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
