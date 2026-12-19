import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Share2, Check, LogOut, Crown, Timer, Award, Lock } from 'lucide-react';
import { TOTAL_GAME_TIME_SECONDS } from '../game/constants';
import type { PersonalRecordsUpdate, MasteryMedalId } from '../utils/personalRecords';
import {
  Competitor,
  ThreeTorneirasSplit,
  RacePerformanceMetrics,
  RoomStandingEntry,
} from '../types/game';
import { CoronationCeremony } from './CoronationCeremony';
import { Top1GoldenBurst } from './Top1GoldenBurst';
import { ConfettiCannonCanvas } from './ConfettiCannonCanvas';
import { PerformanceAnalysisWidget } from './PerformanceAnalysisWidget';
import { AiCoachPanel } from './AiCoachPanel';
import { useI18n } from '../contexts/I18nContext';
import { sounds } from '../audio/soundEffects';
import { AvatarDoll } from './AvatarDoll';
import { getMultiplayerStrings } from '../utils/multiplayerStrings';

interface ResultsPodiumProps {
  competitors: Competitor[];
  userWonPayout: number;
  userRank: number;
  betAmountKz: number;
  threeTorneiras: ThreeTorneirasSplit;
  authoritativeRankings?: RoomStandingEntry[] | null;
  streak?: number;
  performance?: RacePerformanceMetrics | null;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
  isDemo: boolean;
  showPodium?: boolean;
  canPlayAgain?: boolean;
  returnTarget?: 'room' | 'lobby';
  isSpectator?: boolean;
  personalRecordsUpdate?: PersonalRecordsUpdate | null;
}

// ============================================================================
// COROA DOURADA ICÓNICA SOBRE O AVATAR DO 1º LUGAR
// ============================================================================
const GoldenCrownIconOverlay: React.FC<{
  size?: 'lg' | 'sm';
  shouldReduceMotion: boolean;
}> = ({ size = 'lg', shouldReduceMotion }) => {
  if (size === 'sm') {
    return (
      <motion.div
        initial={shouldReduceMotion ? false : { y: -6, scale: 0.65, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.25, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
        data-testid="first-place-crown-badge"
        className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center"
      >
        <Crown
          className="relative w-3.5 h-3.5 text-amber-300 fill-yellow-400 drop-shadow-[0_1px_4px_rgba(250,204,21,0.9)]"
          strokeWidth={2.2}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { y: -18, scale: 0.45, rotate: -10, opacity: 0 }}
      animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
      transition={{ duration: 0.38, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
      data-testid="first-place-golden-crown"
      className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center"
    >
      <span className="absolute w-10 h-7 rounded-full bg-amber-400/35 blur-sm" />

      {/* Coroa Dourada Metálica SVG com joias */}
      <svg
        width="38"
        height="28"
        viewBox="0 0 40 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative drop-shadow-[0_3px_10px_rgba(245,158,11,0.9)]"
      >
        <defs>
          <linearGradient id="goldenCrownGrad" x1="20" y1="3" x2="20" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="35%" stopColor="#FACC15" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="goldenCrownRim" x1="6" y1="22" x2="34" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        <path
          d="M6.5 22.5L4 9.5L12.5 15.5L20 5.5L27.5 15.5L36 9.5L33.5 22.5H6.5Z"
          fill="url(#goldenCrownGrad)"
          stroke="#78350F"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        <rect
          x="6.2"
          y="21.5"
          width="27.6"
          height="4.4"
          rx="2.1"
          fill="url(#goldenCrownRim)"
          stroke="#78350F"
          strokeWidth="1.3"
        />

        <circle cx="4" cy="8.5" r="2.1" fill="#FEF08A" stroke="#92400E" strokeWidth="1" />
        <circle cx="20" cy="4.2" r="2.6" fill="#FEF9C3" stroke="#92400E" strokeWidth="1.1" />
        <circle cx="36" cy="8.5" r="2.1" fill="#FEF08A" stroke="#92400E" strokeWidth="1" />

        <polygon points="20,12.5 22.4,16 20,19.5 17.6,16" fill="#EF4444" stroke="#7F1D1D" strokeWidth="0.8" />
        <circle cx="12.2" cy="17.8" r="1.45" fill="#10B981" stroke="#064E3B" strokeWidth="0.7" />
        <circle cx="27.8" cy="17.8" r="1.45" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="0.7" />

        <path
          d="M11 23.2H29"
          stroke="#FEF9C3"
          strokeWidth="1"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
      </svg>
    </motion.div>
  );
};

// ============================================================================
// SISTEMA DE CONFETES LEVE COM FRAMER MOTION (FINITO E SUAVE A 60FPS)
// ============================================================================
const FramerConfettiOverlay: React.FC<{ burstKey: number }> = ({ burstKey }) => {
  const particles = useMemo(() => {
    const emojis = ['👑', '✨', '🪙', '🎉', '🏆', '⭐'];
    const colors = ['#f59e0b', '#dc2626', '#16a34a', '#06b6d4', '#facc15', '#ec4899'];
    return Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      isEmoji: i % 3 === 0,
      content: i % 3 === 0 ? emojis[i % emojis.length] : null,
      color: colors[i % colors.length],
      left: `${6 + ((i * 6.7) % 88)}%`,
      delay: (i * 0.1) % 1.1,
      duration: 2.8 + ((i * 0.22) % 1.4),
      sway: (i % 2 === 0 ? 1 : -1) * (14 + ((i * 5) % 18)),
      size: i % 3 === 0 ? 17 : 8,
      width: i % 3 === 0 ? undefined : 6 + ((i * 2) % 4),
      height: i % 3 === 0 ? undefined : 11 + ((i * 3) % 8),
    }));
  }, []);

  return (
    <div key={burstKey} className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -30, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ['-4vh', '108vh'],
            x: [0, p.sway, -p.sway * 0.5],
            opacity: [0, 1, 0.9, 0],
            rotate: [0, 220, 420],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: 'easeOut',
            times: [0, 0.14, 0.82, 1],
          }}
          style={{
            position: 'absolute',
            left: p.left,
            top: 0,
            fontSize: p.isEmoji ? `${p.size}px` : undefined,
            width: !p.isEmoji ? `${p.width}px` : undefined,
            height: !p.isEmoji ? `${p.height}px` : undefined,
            backgroundColor: !p.isEmoji ? p.color : undefined,
            borderRadius: !p.isEmoji ? '2px' : undefined,
            willChange: 'transform, opacity',
          }}
        >
          {p.isEmoji && p.content}
        </motion.div>
      ))}
    </div>
  );
};

export const ResultsPodium: React.FC<ResultsPodiumProps> = ({
  competitors,
  userWonPayout,
  userRank,
  betAmountKz,
  threeTorneiras,
  authoritativeRankings = null,
  streak = 0,
  performance = null,
  onPlayAgain,
  onBackToLobby,
  isDemo: _isDemo,
  showPodium = true,
  canPlayAgain = true,
  returnTarget = 'lobby',
  isSpectator = false,
  personalRecordsUpdate = null,
}) => {
  const { lang, t, formatMoney } = useI18n();
  const mpStrings = useMemo(() => getMultiplayerStrings(lang), [lang]);
  const shouldReduceMotion = useReducedMotion();
  const isFirstPlaceWinner = !isSpectator && userRank === 1;
  const [activeTab, setActiveTab] = useState<'ceremony' | 'podium' | 'both'>('ceremony');
  const isCeremonyCalmMode = activeTab === 'ceremony';
  const victoryRibbonLabel = useMemo(() => {
    const code = (lang || 'pt').slice(0, 2);
    if (code === 'en') return '1ST PLACE VICTORY · ROYAL CHAMPION';
    if (code === 'es') return 'VICTORIA 1º LUGAR · CAMPEÓN REAL';
    if (code === 'fr') return 'VICTOIRE 1RE PLACE · CHAMPION ROYAL';
    return 'VITÓRIA 1º LUGAR · CAMPEÃO DO TRONO';
  }, [lang]);
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [ceremonyFinished, setCeremonyFinished] = useState<boolean>(false);
  const [autoReturnSeconds, setAutoReturnSeconds] = useState<number | null>(null);
  const autoReturnCancelledRef = useRef<boolean>(false);
  const autoReturnRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoReturnIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onBackToLobbyRef = useRef(onBackToLobby);
  onBackToLobbyRef.current = onBackToLobby;

  const cancelAutoReturn = useCallback(() => {
    autoReturnCancelledRef.current = true;
    if (autoReturnRef.current) {
      clearTimeout(autoReturnRef.current);
      autoReturnRef.current = null;
    }
    if (autoReturnIntervalRef.current) {
      clearInterval(autoReturnIntervalRef.current);
      autoReturnIntervalRef.current = null;
    }
    setAutoReturnSeconds(null);
  }, []);

  const handleCeremonyFinish = useCallback(() => {
    setCeremonyFinished(true);
  }, []);

  const handleCeremonyReplay = useCallback(() => {
    cancelAutoReturn();
    setCeremonyFinished(false);
  }, [cancelAutoReturn]);

  const handleManualExitToLobby = useCallback(() => {
    cancelAutoReturn();
    sounds.stopCelebrationAudio();
    onBackToLobbyRef.current();
  }, [cancelAutoReturn]);

  const [explosionKey, setExplosionKey] = useState<number>(1);
  const podiumAudioPlayedRef = useRef<boolean>(false);

  const handleTriggerExplosion = () => {
    cancelAutoReturn();
    setExplosionKey((prev) => prev + 1);
    try {
      sounds.playCelebratorySound(userRank === 1);
    } catch (e) {
      console.error('Erro ao acionar som comemorativo:', e);
    }
  };

  useEffect(() => {
    if (!showPodium) {
      podiumAudioPlayedRef.current = false;
      sounds.stopCelebrationAudio();
      return;
    }

    if (!podiumAudioPlayedRef.current) {
      podiumAudioPlayedRef.current = true;
      try {
        if (isFirstPlaceWinner) {
          if (sounds.wasVictoryFanfareTriggeredRecently()) {
            sounds.playCheeringCrowd(4.4, 0.06);
          } else {
            sounds.playFirstPlaceVictoryCelebration();
          }
        } else {
          sounds.playCelebratorySound(false);
        }
      } catch (e) {
        console.error('Erro ao acionar som comemorativo no Pódio:', e);
      }
    }
  }, [showPodium, isFirstPlaceWinner]);

  useEffect(() => {
    return () => {
      sounds.stopCelebrationAudio();
    };
  }, []);

  // Inicia contagem regressiva suave após a cerimónia 3D concluir sem cortar a leitura do jogador
  useEffect(() => {
    if (!showPodium || !ceremonyFinished || autoReturnCancelledRef.current) return;

    const totalWaitSec = activeTab === 'ceremony' ? 6 : 8;
    const totalWaitMs = activeTab === 'ceremony' ? 6000 : 8000;
    setAutoReturnSeconds(totalWaitSec);
    autoReturnIntervalRef.current = setInterval(() => {
      setAutoReturnSeconds((prev) => (prev !== null && prev > 1 ? prev - 1 : prev));
    }, 1000);

    autoReturnRef.current = setTimeout(() => {
      onBackToLobbyRef.current();
    }, totalWaitMs);

    return () => {
      if (autoReturnRef.current) {
        clearTimeout(autoReturnRef.current);
        autoReturnRef.current = null;
      }
      if (autoReturnIntervalRef.current) {
        clearInterval(autoReturnIntervalRef.current);
        autoReturnIntervalRef.current = null;
      }
    };
  }, [showPodium, ceremonyFinished, activeTab]);

  // Salvaguarda: caso a cerimónia 3D não emita onFinish a tempo, liberta o regresso automático
  useEffect(() => {
    if (!showPodium || ceremonyFinished) return;
    const fallbackTimer = setTimeout(() => {
      setCeremonyFinished(true);
    }, 10_000);
    return () => clearTimeout(fallbackTimer);
  }, [showPodium, ceremonyFinished]);

  const sorted = useMemo(() => {
    if (authoritativeRankings && authoritativeRankings.length > 0) {
      const compMap = new Map(competitors.map((c) => [c.id, c]));
      return [...authoritativeRankings]
        .sort((a, b) => a.rank - b.rank)
        .map((r) => {
          const existing = compMap.get(r.id);
          return (
            existing
              ? {
                  ...existing,
                  progressDistance: r.progressDistance,
                  rank: r.rank,
                }
              : {
                  id: r.id,
                  name: r.name,
                  avatar: r.avatar,
                  avatarId: r.avatarId,
                  color: r.color,
                  lane: r.lane,
                  targetLane: r.lane,
                  laneX: 0,
                  yOffset: 0,
                  progressDistance: r.progressDistance,
                  action: 'running' as const,
                  jumpY: 0,
                  isBot: r.isBot,
                  isPlayer: false,
                  stumbling: false,
                  finished: true,
                  rank: r.rank,
                }
          );
        });
    }
    return [...competitors].sort((a, b) => b.progressDistance - a.progressDistance);
  }, [authoritativeRankings, competitors]);

  const breakdownRows = useMemo(() => {
    const leaderDist = sorted[0]?.progressDistance ?? 0;
    const avgSpeedMps = leaderDist > 1 ? leaderDist / Math.max(1, TOTAL_GAME_TIME_SECONDS) : 18;
    return sorted.map((runner, idx) => {
      const rank = idx + 1;
      const auth = authoritativeRankings?.find((a) => a.id === runner.id);
      const runnerBet = auth?.betAmount ?? betAmountKz;
      const runnerPayout =
        auth?.payoutKz ??
        (rank === 1
          ? threeTorneiras.firstPrizeKz
          : rank === 2
          ? threeTorneiras.secondPrizeKz
          : rank === 3
          ? threeTorneiras.thirdPrizeKz
          : 0);
      const gapMeters = Math.max(0, leaderDist - runner.progressDistance);
      const gapMs = Math.round((gapMeters / Math.max(4, avgSpeedMps)) * 1000);
      return {
        runner,
        rank,
        betAmount: runnerBet,
        payoutKz: runnerPayout,
        gapMeters,
        gapMs,
      };
    });
  }, [
    sorted,
    authoritativeRankings,
    betAmountKz,
    threeTorneiras.firstPrizeKz,
    threeTorneiras.secondPrizeKz,
    threeTorneiras.thirdPrizeKz,
  ]);

  const photoFinishTop = useMemo(() => breakdownRows.slice(0, 3), [breakdownRows]);
  const isClosePhotoFinish =
    photoFinishTop.length >= 2 && photoFinishTop[1].gapMeters <= 12;
  const formatGapTime = (ms: number) =>
    ms >= 1000 ? `+${(ms / 1000).toFixed(2)}s` : `+${ms}ms`;
  const langCode = (lang || 'pt').slice(0, 2);
  const photoFinishLabels =
    langCode === 'pt'
      ? {
          title: 'Photo Finish',
          closeBadge: 'Decidido ao milímetro',
          leaderTag: 'Líder',
          gapHint: 'Diferença exata para o 1º lugar',
        }
      : langCode === 'es'
      ? {
          title: 'Photo Finish',
          closeBadge: 'Decidido al milímetro',
          leaderTag: 'Líder',
          gapHint: 'Diferencia exacta respecto al 1º',
        }
      : langCode === 'fr'
      ? {
          title: 'Photo Finish',
          closeBadge: 'Au millimètre',
          leaderTag: 'Vainqueur',
          gapHint: 'Écart exact avec le 1er',
        }
      : {
          title: 'Photo Finish',
          closeBadge: 'Razor close',
          leaderTag: 'Winner',
          gapHint: 'Exact margin behind 1st',
        };

  const netResultKz = userWonPayout - betAmountKz;

  const renderRunnerName = (comp: Competitor) => {
    if (!comp.isPlayer || comp.name.includes(t.youTag)) return comp.name;
    return `${comp.name} ${t.youTag}`;
  };

  // Função para Partilhar Resultado (Share Result) via Web Share API com fallback
  const handleShareResult = async () => {
    cancelAutoReturn();

    const player = competitors.find((c) => c.isPlayer) || sorted.find((c) => c.isPlayer);
    const playerDist = player ? Math.floor(player.progressDistance) : 0;
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : 'https://reirun.ao';

    const prizeStr =
      userWonPayout > 0 ? `${t.podium.prizeLabel}: +${formatMoney(userWonPayout)}` : '';

    const headline = t.podium.shareTemplate
      .replace('{rank}', String(userRank))
      .replace('{streak}', String(streak))
      .replace('{prize}', prizeStr)
      .replace('{dist}', String(playerDist));

    const shareMessage = `${headline}\n👑 ${t.officialPhrase}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `Rei Run — ${t.podium.shareBtn}`,
          text: shareMessage,
          url: shareUrl,
        });
        setShareState('shared');
        try {
          sounds.playCoin();
        } catch {}
        setTimeout(() => setShareState('idle'), 3000);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    const clipboardText = `${shareMessage}\n${shareUrl}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(clipboardText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = clipboardText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setShareState('copied');
      try {
        sounds.playCoin();
      } catch {}
      setTimeout(() => setShareState('idle'), 3000);
    } catch (err) {
      console.warn('Erro ao partilhar/copiar resultado:', err);
    }
  };

  const first = sorted[0];
  const second = sorted[1];
  const third = sorted[2];

  const rankBackdropClass =
    userRank === 1
      ? 'podium-bg-rank-1'
      : userRank === 2
      ? 'podium-bg-rank-2'
      : userRank === 3
      ? 'podium-bg-rank-3'
      : 'podium-bg-rank-other';

  const rankModalAccentClass =
    userRank === 1
      ? 'border-amber-400/80 shadow-[0_18px_48px_rgba(245,158,11,0.28)]'
      : userRank === 2
      ? 'border-slate-300/60 shadow-[0_18px_40px_rgba(148,163,184,0.22)]'
      : userRank === 3
      ? 'border-amber-600/65 shadow-[0_16px_36px_rgba(217,119,6,0.2)]'
      : 'border-zinc-700/70 shadow-2xl';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden podium-bg-base ${rankBackdropClass}`}
    >
      {showPodium && isFirstPlaceWinner && !shouldReduceMotion && (
        <>
          <ConfettiCannonCanvas burstKey={explosionKey} />
          <FramerConfettiOverlay burstKey={explosionKey} />
        </>
      )}

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 game-panel-gold rounded-3xl max-w-2xl w-full p-4 sm:p-6 flex flex-col gap-3.5 text-zinc-100 my-auto max-h-[92vh] overflow-y-auto overscroll-contain ${rankModalAccentClass}`}
      >
        {!isCeremonyCalmMode && !isSpectator && userRank === 1 && !shouldReduceMotion && (
          <Top1GoldenBurst burstKey={explosionKey} variant="overlay" />
        )}

        {/* Botões de Ação no topo direito */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {!isSpectator && (
            <button
              type="button"
              onClick={handleShareResult}
              className={`p-2 px-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono font-bold shadow ${
                shareState !== 'idle'
                  ? 'bg-emerald-950/90 border border-emerald-400 text-emerald-300'
                  : 'game-btn-secondary text-amber-300 hover:text-amber-200'
              }`}
              title={t.podium.shareBtn}
            >
              {shareState !== 'idle' ? (
                <Check size={14} className="text-emerald-400" />
              ) : (
                <Share2 size={14} />
              )}
              <span className="hidden sm:inline">
                {shareState === 'shared'
                  ? t.podium.sharedBtn
                  : shareState === 'copied'
                  ? t.podium.copiedBtn
                  : t.podium.shareBtn}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={handleManualExitToLobby}
            className="p-2 px-2.5 rounded-xl game-btn-secondary text-zinc-300 hover:text-amber-300 cursor-pointer flex items-center gap-1 text-xs font-mono"
            title={t.podium.mainMenuBtn}
          >
            <span>✕</span>
            <span className="hidden sm:inline">{t.podium.mainMenuBtn}</span>
          </button>
        </div>

        {/* 1. Header com Coroa Real */}
        <div className="flex flex-col items-center text-center relative z-10 pt-6 sm:pt-0">
          {isFirstPlaceWinner && (
            <motion.div
              key={`victory-ribbon-${explosionKey}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mb-2 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500/25 via-yellow-400/30 to-amber-500/25 border border-amber-300/75 text-amber-200 text-[10px] sm:text-[11px] font-mono font-black tracking-widest uppercase shadow-[0_0_16px_rgba(250,204,21,0.3)]"
            >
              <span aria-hidden="true">🏆</span>
              <span>{victoryRibbonLabel}</span>
              <span aria-hidden="true">✨</span>
            </motion.div>
          )}

          <motion.div
            initial={shouldReduceMotion ? false : { y: 12, scale: 0.8, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            transition={{ duration: 0.28, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-1"
          >
            <span className="relative text-4xl sm:text-5xl filter drop-shadow-[0_0_14px_rgba(245,158,11,0.75)]">
              {isSpectator ? '👻' : '👑'}
            </span>
            {isFirstPlaceWinner && (
              <span className="absolute -top-1 -right-2 text-xl" aria-hidden="true">
                ✨
              </span>
            )}
          </motion.div>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-wider text-amber-400 font-sans">
            {isSpectator
              ? first
                ? `🏆 ${first.name}`
                : mpStrings.spectatorResultsBadge
              : userRank === 1
              ? t.podium.rank1Title
              : userRank === 2
              ? t.podium.rank2Title
              : userRank === 3
              ? t.podium.rank3Title
              : `${t.podium.rankOtherPrefix} #${userRank}`}
          </h2>

          <p className="text-[11px] font-mono text-zinc-400 mt-0.5">
            &quot;{t.officialPhrase}&quot;
          </p>

          {isSpectator ? (
            <div className="my-2 px-4 py-1.5 rounded-xl bg-sky-950/75 border border-sky-400/55 text-sky-200 text-xs font-mono font-bold flex flex-col items-center gap-0.5">
              <span>👻 {mpStrings.spectatorResultsBadge}</span>
              <span className="text-[10px] text-sky-300/90 font-normal">
                {mpStrings.noBetSpectatorNote}
              </span>
            </div>
          ) : (
            <>
              {streak > 0 && (
                <motion.div
                  initial={isCeremonyCalmMode ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.28, type: 'spring' }}
                  className={`my-1 px-3.5 py-1 rounded-full border flex items-center gap-1.5 font-mono text-xs font-bold ${
                    streak >= 3
                      ? 'bg-gradient-to-r from-amber-500/25 via-orange-500/25 to-red-500/25 border-orange-400 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]'
                      : 'game-subplate border-amber-500/40 text-amber-300'
                  }`}
                >
                  <span className="text-sm">🔥</span>
                  <span>
                    {t.podium.streakLabel} <strong>{streak}x {t.podium.consecutiveSuffix}</strong>
                  </span>
                  {streak >= 3 && (
                    <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-black">
                      {t.podium.hotBadge}
                    </span>
                  )}
                </motion.div>
              )}

              {userWonPayout > 0 && netResultKz > 0 ? (
                <motion.div
                  initial={isCeremonyCalmMode ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.35, type: 'spring' }}
                  className="my-2 px-5 py-2 rounded-2xl bg-gradient-to-r from-emerald-950/90 via-emerald-900/60 to-emerald-950/90 border border-emerald-400/60 text-emerald-300 flex items-center gap-2.5 shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                >
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {t.podium.prizeLabel} (#{userRank}):
                  </span>
                  <span className="font-mono font-black text-xl sm:text-2xl text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.6)]">
                    +{formatMoney(userWonPayout)}
                  </span>
                </motion.div>
              ) : userWonPayout > 0 && netResultKz === 0 ? (
                <motion.div
                  initial={isCeremonyCalmMode ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.35, type: 'spring' }}
                  className="my-2 px-4 py-2 rounded-2xl bg-sky-950/85 border border-sky-400/60 text-sky-200 flex items-center gap-2.5 shadow-[0_0_20px_rgba(56,189,248,0.2)]"
                >
                  <span className="text-xs font-bold uppercase tracking-wider">
                    🛡️ #{userRank} · Aposta Mantida (Sem Perda):
                  </span>
                  <span className="font-mono font-black text-lg text-sky-300">
                    ={formatMoney(userWonPayout)}
                  </span>
                </motion.div>
              ) : (
                <div className="my-1.5 px-3 py-1 rounded-xl game-subplate text-xs text-zinc-400 font-mono">
                  {t.podium.finishedInSub} <strong className="text-amber-400 font-bold">#{userRank}</strong>
                </div>
              )}

              {/* Resumo Financeiro da Tua Partida: Apostaste · Recebeste · Saldo Líquido */}
              <div className="w-full grid grid-cols-3 gap-2 my-1 font-mono">
                <div className="p-2 rounded-xl game-subplate border border-zinc-700/70 flex flex-col items-center">
                  <span className="text-[9px] uppercase text-zinc-400 font-bold">
                    {mpStrings.youBetLabel}
                  </span>
                  <span className="text-xs sm:text-sm font-black text-zinc-100 tabular-nums">
                    {formatMoney(betAmountKz)}
                  </span>
                </div>
                <div
                  className={`p-2 rounded-xl border flex flex-col items-center ${
                    netResultKz > 0
                      ? 'bg-emerald-950/75 border-emerald-500/50'
                      : userWonPayout > 0
                      ? 'bg-sky-950/70 border-sky-500/50'
                      : 'game-subplate border-zinc-700/70'
                  }`}
                >
                  <span className="text-[9px] uppercase text-zinc-400 font-bold">
                    {mpStrings.youWonLabel}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-black tabular-nums ${
                      netResultKz > 0
                        ? 'text-emerald-400'
                        : userWonPayout > 0
                        ? 'text-sky-300'
                        : 'text-zinc-400'
                    }`}
                  >
                    {netResultKz > 0
                      ? `+${formatMoney(userWonPayout)}`
                      : userWonPayout > 0
                      ? `=${formatMoney(userWonPayout)}`
                      : formatMoney(0)}
                  </span>
                </div>
                <div
                  className={`p-2 rounded-xl border flex flex-col items-center ${
                    netResultKz > 0
                      ? 'bg-amber-500/15 border-amber-400/60'
                      : netResultKz === 0
                      ? 'game-subplate border-zinc-700/70'
                      : 'bg-rose-950/50 border-rose-500/40'
                  }`}
                >
                  <span className="text-[9px] uppercase text-zinc-400 font-bold">
                    {mpStrings.netResultLabel}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-black tabular-nums ${
                      netResultKz > 0
                        ? 'text-amber-300'
                        : netResultKz === 0
                        ? 'text-zinc-200'
                        : 'text-rose-400'
                    }`}
                  >
                    {netResultKz > 0 ? '+' : ''}
                    {formatMoney(netResultKz)}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Seletor de visualização */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 game-subplate p-1 rounded-xl border border-amber-500/35 text-xs font-mono mt-1">
            <button
              onClick={() => {
                cancelAutoReturn();
                setActiveTab('both');
              }}
              type="button"
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold ${
                activeTab === 'both'
                  ? 'bg-amber-500 text-zinc-950 shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.podium.tabFull}
            </button>
            <button
              onClick={() => {
                cancelAutoReturn();
                setActiveTab('ceremony');
              }}
              type="button"
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold ${
                activeTab === 'ceremony'
                  ? 'bg-amber-500 text-zinc-950 shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.podium.tabCeremony}
            </button>
            <button
              onClick={() => {
                cancelAutoReturn();
                setActiveTab('podium');
              }}
              type="button"
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold ${
                activeTab === 'podium'
                  ? 'bg-amber-500 text-zinc-950 shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.podium.tabPodium}
            </button>
            {(isFirstPlaceWinner || (!isCeremonyCalmMode && !isSpectator)) && (
              <button
                onClick={handleTriggerExplosion}
                type="button"
                className="px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 border border-amber-500/50 flex items-center gap-1 active:scale-95"
              >
                {t.podium.explodeBtn}
              </button>
            )}
          </div>
        </div>

        {(activeTab === 'ceremony' || activeTab === 'both') && first && (
          <div className="relative z-10">
            <CoronationCeremony
              winner={first}
              onFinish={handleCeremonyFinish}
              onReplayRequest={handleCeremonyReplay}
            />
          </div>
        )}

        {(activeTab === 'podium' || activeTab === 'both') && (
          <motion.div
            key={`podium-stage-${activeTab}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 pt-5 pb-1"
          >
              <div className="flex items-end justify-center gap-2 sm:gap-3 h-56 sm:h-64 relative">
                {/* Base luminosa do palco */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-4 right-4 h-3 rounded-full bg-gradient-to-r from-transparent via-amber-400/30 to-transparent blur-sm pointer-events-none"
                />

                {second && (
                  <div className="flex-1 flex flex-col items-center max-w-[145px] relative">
                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? false
                          : { y: 78, opacity: 0, scale: 0.42, rotate: -8 }
                      }
                      animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 265,
                        damping: 15,
                        mass: 0.9,
                        delay: shouldReduceMotion ? 0 : 0.36,
                      }}
                      className="flex flex-col items-center mb-1.5 text-center z-10"
                    >
                      <motion.div
                        initial={shouldReduceMotion ? false : { y: 16, scale: 0.65 }}
                        animate={{ y: 0, scale: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 320,
                          damping: 13,
                          delay: shouldReduceMotion ? 0 : 0.42,
                        }}
                        className="relative"
                      >
                        <AvatarDoll
                          avatarId={second.avatarId}
                          name={second.name}
                          color={second.color}
                          size={42}
                          variant="full"
                          className="filter drop-shadow-[0_6px_12px_rgba(148,163,184,0.35)]"
                        />
                        <motion.span
                          initial={shouldReduceMotion ? false : { scale: 0, rotate: -30 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 14,
                            delay: shouldReduceMotion ? 0 : 0.56,
                          }}
                          className="absolute -bottom-1 -right-1 text-xs"
                        >
                          🥈
                        </motion.span>
                      </motion.div>
                      <span className="text-[11px] font-black text-zinc-200 truncate w-full mt-0.5">
                        {renderRunnerName(second)}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-400">
                        {Math.floor(second.progressDistance)}m · {mpStrings.stakePerRunnerShort}:{' '}
                        {formatMoney(breakdownRows[1]?.betAmount ?? betAmountKz)}
                      </span>
                      {(breakdownRows[1]?.payoutKz ?? threeTorneiras.secondPrizeKz) > 0 ? (
                        <span className="text-[11px] font-mono font-black text-emerald-400 bg-emerald-950/90 px-2 py-0.5 rounded-md border border-emerald-800 mt-0.5">
                          +{formatMoney(breakdownRows[1]?.payoutKz ?? threeTorneiras.secondPrizeKz)}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono font-bold text-rose-300 bg-rose-950/80 px-2 py-0.5 rounded-md border border-rose-800/80 mt-0.5">
                          {formatMoney(0)}
                        </span>
                      )}
                    </motion.div>

                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleY: 0, y: 20, opacity: 0 }}
                      animate={{ scaleY: 1, y: 0, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        damping: 18,
                        stiffness: 230,
                        delay: shouldReduceMotion ? 0 : 0.22,
                      }}
                      style={{ originY: 1 }}
                      className="w-full h-22 sm:h-26 bg-gradient-to-t from-zinc-800 via-slate-700 to-slate-600 rounded-t-2xl border-t-2 border-x border-slate-400/60 shadow-lg flex flex-col items-center justify-center p-1 relative overflow-hidden"
                    >
                      <div className="text-2xl sm:text-3xl font-black font-mono text-slate-200">
                        2
                      </div>
                      <span className="text-[9px] font-mono uppercase tracking-wider font-bold text-slate-300">
                        {t.podium.secondPlace}
                      </span>
                      <span className="text-[8px] font-mono text-slate-400">
                        {threeTorneiras.secondPercent ?? 20}%
                      </span>
                    </motion.div>
                  </div>
                )}

                {first && (
                  <div className="flex-1 flex flex-col items-center max-w-[160px] relative">
                    {userRank === 1 && !shouldReduceMotion && (
                      <Top1GoldenBurst burstKey={explosionKey} variant="pedestal" />
                    )}

                    {/* Onda dourada ao aterrar no degrau do 1º lugar */}
                    {!shouldReduceMotion && (
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: [0.5, 1.45], opacity: [0.65, 0] }}
                        transition={{ duration: 0.7, delay: 0.35, ease: 'easeOut' }}
                        className="absolute top-10 w-20 h-20 rounded-full border-2 border-amber-300/65 pointer-events-none"
                      />
                    )}

                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? false
                          : { y: 42, opacity: 0, scale: 0.72 }
                      }
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.34,
                        delay: shouldReduceMotion ? 0 : 0.18,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex flex-col items-center mb-1.5 text-center z-10"
                    >
                      <div className="relative mt-2">
                        <GoldenCrownIconOverlay
                          size="lg"
                          shouldReduceMotion={Boolean(shouldReduceMotion)}
                        />
                        <AvatarDoll
                          avatarId={first.avatarId}
                          name={first.name}
                          color={first.color}
                          size={52}
                          variant="full"
                          className="filter drop-shadow-[0_0_12px_rgba(245,158,11,0.75)]"
                        />
                        <span className="absolute -bottom-1 -right-1 text-sm">🏆</span>
                      </div>

                      <span className="text-xs font-black text-amber-300 truncate w-full mt-0.5">
                        {renderRunnerName(first)}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {Math.floor(first.progressDistance)}m · {mpStrings.stakePerRunnerShort}:{' '}
                        {formatMoney(breakdownRows[0]?.betAmount ?? betAmountKz)}
                      </span>
                      <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-md border border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)] mt-0.5">
                        +{formatMoney(breakdownRows[0]?.payoutKz ?? threeTorneiras.firstPrizeKz)}
                      </span>
                    </motion.div>

                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleY: 0, opacity: 0 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      transition={{
                        duration: 0.32,
                        delay: shouldReduceMotion ? 0 : 0.12,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{ originY: 1 }}
                      className="w-full h-28 sm:h-32 bg-gradient-to-t from-amber-950 via-yellow-700 to-amber-500 rounded-t-2xl border-t-2 border-x border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.32)] flex flex-col items-center justify-center p-1 relative overflow-hidden"
                    >
                      <div className="text-3xl sm:text-4xl font-black font-mono text-zinc-950 drop-shadow">
                        1
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-wider font-black text-amber-950">
                        {t.podium.championBadge}
                      </span>
                      <span className="text-[8px] font-mono text-amber-950/80 font-bold">
                        {threeTorneiras.firstPercent ?? 50}%
                      </span>
                    </motion.div>
                  </div>
                )}

                {third && (
                  <div className="flex-1 flex flex-col items-center max-w-[145px] relative">
                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? false
                          : { y: 66, opacity: 0, scale: 0.45, rotate: 8 }
                      }
                      animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 270,
                        damping: 15,
                        mass: 0.88,
                        delay: shouldReduceMotion ? 0 : 0.22,
                      }}
                      className="flex flex-col items-center mb-1.5 text-center z-10"
                    >
                      <motion.div
                        initial={shouldReduceMotion ? false : { y: 14, scale: 0.65 }}
                        animate={{ y: 0, scale: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 320,
                          damping: 14,
                          delay: shouldReduceMotion ? 0 : 0.28,
                        }}
                        className="relative"
                      >
                        <AvatarDoll
                          avatarId={third.avatarId}
                          name={third.name}
                          color={third.color}
                          size={40}
                          variant="full"
                          className="filter drop-shadow-[0_6px_12px_rgba(217,119,6,0.35)]"
                        />
                        <motion.span
                          initial={shouldReduceMotion ? false : { scale: 0, rotate: 20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 14,
                            delay: shouldReduceMotion ? 0 : 0.42,
                          }}
                          className="absolute -bottom-1 -right-1 text-xs"
                        >
                          🥉
                        </motion.span>
                      </motion.div>
                      <span className="text-[11px] font-black text-zinc-200 truncate w-full mt-0.5">
                        {renderRunnerName(third)}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-400">
                        {Math.floor(third.progressDistance)}m · {mpStrings.stakePerRunnerShort}:{' '}
                        {formatMoney(breakdownRows[2]?.betAmount ?? betAmountKz)}
                      </span>
                      {(breakdownRows[2]?.payoutKz ?? threeTorneiras.thirdPrizeKz) > 0 ? (
                        <span className="text-[10px] font-mono font-bold text-sky-300 bg-sky-950/85 px-2 py-0.5 rounded-md border border-sky-500/60 mt-0.5">
                          ={formatMoney(breakdownRows[2]?.payoutKz ?? threeTorneiras.thirdPrizeKz)}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800/80 mt-0.5">
                          {t.podium.honorBadge}
                        </span>
                      )}
                    </motion.div>

                    <motion.div
                      initial={shouldReduceMotion ? false : { scaleY: 0, y: 18, opacity: 0 }}
                      animate={{ scaleY: 1, y: 0, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        damping: 18,
                        stiffness: 235,
                        delay: shouldReduceMotion ? 0 : 0.12,
                      }}
                      style={{ originY: 1 }}
                      className="w-full h-16 sm:h-20 bg-gradient-to-t from-amber-950 via-yellow-900 to-yellow-800 rounded-t-2xl border-t-2 border-x border-amber-600/70 shadow-md flex flex-col items-center justify-center p-1 relative overflow-hidden"
                    >
                      <div className="text-xl sm:text-2xl font-black font-mono text-amber-200">
                        3
                      </div>
                      <span className="text-[9px] font-mono uppercase tracking-wider font-bold text-amber-300">
                        {t.podium.thirdPlace}
                      </span>
                      <span className="text-[8px] font-mono text-sky-300/90">
                        {threeTorneiras.thirdKeepsStake ? '0% Perda' : t.podium.honorBadge}
                      </span>
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

        {/* Photo Finish: Diferença exata em metros e milissegundos entre os primeiros */}
        {photoFinishTop.length >= 2 && (
          <div
            data-testid="photo-finish-card"
            className={`game-subplate rounded-2xl p-3 flex flex-col gap-2 font-mono border ${
              isClosePhotoFinish ? 'border-amber-400/65' : 'border-zinc-700/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                <Timer size={13} className="shrink-0" />
                <span>{photoFinishLabels.title}</span>
                {isClosePhotoFinish && (
                  <span className="text-emerald-300 font-bold normal-case tracking-normal">
                    · {photoFinishLabels.closeBadge}
                  </span>
                )}
              </div>
              <span className="text-[9px] text-zinc-400 hidden sm:inline">
                {photoFinishLabels.gapHint}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {photoFinishTop.map(({ runner, rank, gapMeters, gapMs }) => {
                const leaderDist = photoFinishTop[0]?.runner.progressDistance || 1;
                const widthPct = Math.max(
                  12,
                  Math.min(100, (runner.progressDistance / Math.max(1, leaderDist)) * 100)
                );
                return (
                  <div key={runner.id} className="flex flex-col gap-0.5 px-1">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-black w-5 shrink-0 ${
                            rank === 1
                              ? 'text-amber-300'
                              : rank === 2
                              ? 'text-sky-300'
                              : 'text-orange-300'
                          }`}
                        >
                          {rank}º
                        </span>
                        <span className="font-sans font-bold text-zinc-100 truncate">
                          {renderRunnerName(runner)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-zinc-300">
                          {runner.progressDistance.toFixed(1)}m
                        </span>
                        {rank === 1 ? (
                          <span className="text-amber-300 font-black text-[9px] uppercase">
                            {photoFinishLabels.leaderTag}
                          </span>
                        ) : (
                          <span
                            data-testid={`photo-finish-gap-${rank}`}
                            className={`font-bold text-[10px] ${
                              gapMeters <= 5 ? 'text-emerald-300' : 'text-zinc-400'
                            }`}
                          >
                            -{gapMeters.toFixed(1)}m · {formatGapTime(gapMs)}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden relative">
                      <div
                        className={`h-full rounded-full ${
                          rank === 1
                            ? 'bg-amber-400'
                            : rank === 2
                            ? 'bg-sky-400'
                            : 'bg-orange-400'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tabela Completa: Quanto Cada Corredor Apostou e Ganhou */}
        <div className="game-subplate rounded-2xl p-3 flex flex-col gap-2 font-mono text-xs border border-amber-500/25">
          <div className="flex items-center justify-between text-[10px] text-amber-400 uppercase tracking-wider font-black px-1">
            <span>💰 {mpStrings.breakdownTitle}</span>
            <span className="text-zinc-400">
              {breakdownRows.length} {t.lobby.playersSuffix}
            </span>
          </div>

          <div className="grid grid-cols-12 gap-1 px-2 py-1 text-[9px] uppercase text-zinc-500 font-bold border-b border-white/10">
            <span className="col-span-5">{mpStrings.colRunner}</span>
            <span className="col-span-2 text-right">{mpStrings.colDistance}</span>
            <span className="col-span-2 text-right">{mpStrings.colBet}</span>
            <span className="col-span-3 text-right">{mpStrings.colWon}</span>
          </div>

          <div className="flex flex-col gap-1">
            {breakdownRows.map(({ runner, rank, betAmount: rBet, payoutKz, gapMeters }, idx) => (
              <motion.div
                key={runner.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: shouldReduceMotion ? 0 : Math.min(0.18, idx * 0.035),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`grid grid-cols-12 gap-1 items-center px-2 py-1.5 rounded-xl border ${
                  runner.isPlayer
                    ? 'bg-amber-500/15 border-amber-400/60 text-amber-100'
                    : rank <= 2
                    ? 'bg-emerald-950/35 border-emerald-500/30 text-zinc-200'
                    : 'game-panel border-zinc-800/80 text-zinc-300'
                }`}
              >
                <div className="col-span-5 flex items-center gap-1.5 min-w-0">
                  <span
                    className={`text-[10px] font-black w-4 shrink-0 ${
                      rank === 1
                        ? 'text-amber-400'
                        : rank === 2
                        ? 'text-sky-400'
                        : rank === 3
                        ? 'text-orange-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}º`}
                  </span>
                  <div className="relative shrink-0">
                    {rank === 1 && (
                      <GoldenCrownIconOverlay
                        size="sm"
                        shouldReduceMotion={Boolean(shouldReduceMotion)}
                      />
                    )}
                    <AvatarDoll
                      avatarId={runner.avatarId}
                      name={runner.name}
                      color={runner.color}
                      size={20}
                      variant="bust"
                    />
                  </div>
                  <span className="truncate font-sans font-bold text-[11px]">
                    {renderRunnerName(runner)}
                  </span>
                </div>
                <span className="col-span-2 text-right text-[10px] text-zinc-300 tabular-nums leading-tight flex flex-col items-end">
                  <span>{runner.progressDistance.toFixed(1)}m</span>
                  {rank > 1 && gapMeters > 0.05 && (
                    <span className="text-[8px] text-zinc-500">
                      -{gapMeters.toFixed(1)}m
                    </span>
                  )}
                </span>
                <span className="col-span-2 text-right text-[10px] text-zinc-300 tabular-nums">
                  {formatMoney(rBet)}
                </span>
                <span
                  className={`col-span-3 text-right text-[11px] font-black tabular-nums ${
                    payoutKz > rBet
                      ? 'text-emerald-400'
                      : payoutKz > 0
                      ? 'text-sky-300'
                      : 'text-zinc-500'
                  }`}
                >
                  {payoutKz > rBet
                    ? `+${formatMoney(payoutKz)}`
                    : payoutKz > 0
                    ? `=${formatMoney(payoutKz)}`
                    : formatMoney(0)}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recordes Pessoais & Medalhas de Domínio */}
        {personalRecordsUpdate && !isSpectator && (() => {
          const { records, newBestDistance, newBestCombo, newlyUnlockedMedals } =
            personalRecordsUpdate;
          const isNewAny = newBestDistance || newBestCombo || newlyUnlockedMedals.length > 0;
          const medalMeta: Array<{ id: MasteryMedalId; icon: string; pt: string; es: string; fr: string; en: string }> = [
            { id: 'sprinter', icon: '🏃', pt: '500m+', es: '500m+', fr: '500m+', en: '500m+' },
            { id: 'acrobat', icon: '🔥', pt: 'Combo 5x', es: 'Combo 5x', fr: 'Combo 5x', en: '5x Combo' },
            { id: 'crown', icon: '👑', pt: '3 Vitórias', es: '3 Victorias', fr: '3 Victoires', en: '3 Wins' },
            { id: 'clean', icon: '🛡️', pt: 'Sem Tropeços', es: 'Sin Fallos', fr: 'Sans Faute', en: 'Clean Run' },
            { id: 'weatherMaster', icon: '🌦️', pt: '4 Climas', es: '4 Climas', fr: '4 Climats', en: '4 Weathers' },
          ];
          const recLabels =
            langCode === 'pt'
              ? { title: 'Recordes Pessoais', newTag: 'Novo recorde!', dist: 'Melhor', combo: 'Combo', wins: 'Vitórias', races: 'Corridas' }
              : langCode === 'es'
              ? { title: 'Récords Personales', newTag: '¡Nuevo récord!', dist: 'Mejor', combo: 'Combo', wins: 'Victorias', races: 'Carreras' }
              : langCode === 'fr'
              ? { title: 'Records Personnels', newTag: 'Nouveau record !', dist: 'Meilleur', combo: 'Combo', wins: 'Victoires', races: 'Courses' }
              : { title: 'Personal Records', newTag: 'New record!', dist: 'Best', combo: 'Combo', wins: 'Wins', races: 'Races' };

          return (
            <div
              data-testid="personal-records-card"
              className={`game-subplate rounded-2xl p-3 flex flex-col gap-2 font-mono border ${
                isNewAny ? 'border-amber-400/70' : 'border-zinc-700/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300">
                  <Award size={13} className="shrink-0" />
                  <span>{recLabels.title}</span>
                </div>
                {isNewAny && (
                  <span
                    data-testid="new-personal-record-badge"
                    className="text-[9px] font-black text-emerald-300 uppercase"
                  >
                    ★ {recLabels.newTag}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-center">
                <div className={`rounded-xl px-1.5 py-1.5 border ${newBestDistance ? 'bg-amber-500/15 border-amber-400/70' : 'bg-zinc-950/60 border-zinc-800'}`}>
                  <div className="text-[11px] font-black text-zinc-100 tabular-nums">{records.bestDistance.toFixed(1)}m</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{recLabels.dist}</div>
                </div>
                <div className={`rounded-xl px-1.5 py-1.5 border ${newBestCombo ? 'bg-emerald-500/15 border-emerald-400/70' : 'bg-zinc-950/60 border-zinc-800'}`}>
                  <div className="text-[11px] font-black text-zinc-100 tabular-nums">{records.bestCombo}x</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{recLabels.combo}</div>
                </div>
                <div className="rounded-xl px-1.5 py-1.5 border bg-zinc-950/60 border-zinc-800">
                  <div className="text-[11px] font-black text-amber-300 tabular-nums">{records.totalWins}</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{recLabels.wins}</div>
                </div>
                <div className="rounded-xl px-1.5 py-1.5 border bg-zinc-950/60 border-zinc-800">
                  <div className="text-[11px] font-black text-zinc-200 tabular-nums">{records.totalRaces}</div>
                  <div className="text-[8px] text-zinc-400 uppercase">{recLabels.races}</div>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {medalMeta.map((m) => {
                  const unlocked = records.unlockedMedals.includes(m.id);
                  const justUnlocked = newlyUnlockedMedals.includes(m.id);
                  const label = langCode === 'pt' ? m.pt : langCode === 'es' ? m.es : langCode === 'fr' ? m.fr : m.en;
                  return (
                    <div
                      key={m.id}
                      data-testid={`mastery-medal-${m.id}`}
                      data-unlocked={unlocked ? 'true' : 'false'}
                      className={`rounded-xl px-1 py-1.5 border flex flex-col items-center justify-center gap-0.5 text-center ${
                        justUnlocked
                          ? 'bg-amber-500/20 border-amber-300 text-amber-100'
                          : unlocked
                          ? 'bg-emerald-950/45 border-emerald-500/50 text-emerald-100'
                          : 'bg-zinc-950/55 border-zinc-800 text-zinc-500 opacity-75'
                      }`}
                    >
                      <span className="text-sm leading-none flex items-center gap-0.5" aria-hidden="true">
                        {unlocked ? m.icon : <Lock size={11} className="text-zinc-500" />}
                      </span>
                      <span className="text-[8px] font-bold leading-tight truncate w-full">
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Widget Análise de Desempenho com Framer Motion */}
        {performance && (
          <PerformanceAnalysisWidget
            performance={performance}
            userRank={userRank}
            onInteract={cancelAutoReturn}
          />
        )}

        {/* Coach IA Tático com Gemini */}
        <AiCoachPanel
          playerName={
            competitors.find((c) => c.isPlayer)?.name || 'Corredor'
          }
          avatarName={
            competitors.find((c) => c.isPlayer)?.avatarId || 'rei-zero'
          }
          performance={performance}
          userRank={userRank}
          mode="post-race"
          onInteract={cancelAutoReturn}
        />

        <div className="game-subplate p-2.5 rounded-2xl border border-amber-500/35 flex flex-wrap items-center justify-between text-[11px] font-mono gap-2">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold">
              {t.podium.potSummary} {formatMoney(threeTorneiras.totalPotKz)}
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-emerald-400">
              {threeTorneiras.winnersPercent ?? 90}% ({formatMoney(threeTorneiras.winnersPotKz)})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-400">
              {threeTorneiras.housePercent ?? 6.7}% ({formatMoney(threeTorneiras.houseFeeKz)})
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-amber-400 font-bold">
              {threeTorneiras.creatorPercent ?? 3.3}% ({formatMoney(threeTorneiras.creatorRoyaltyKz)})
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-0.5">
          {!isSpectator && (
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="button"
              onClick={handleShareResult}
              className={`w-full py-2.5 px-4 rounded-2xl font-mono font-bold text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg ${
                shareState !== 'idle'
                  ? 'bg-emerald-950/90 border border-emerald-400 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                  : 'game-btn-secondary border-amber-500/40 text-amber-300 hover:border-amber-400 hover:text-amber-200'
              }`}
            >
              {shareState !== 'idle' ? (
                <>
                  <Check size={16} className="text-emerald-400 animate-bounce" />
                  <span>
                    {shareState === 'shared' ? t.podium.sharedBtn : t.podium.copiedBtn}
                  </span>
                </>
              ) : (
                <>
                  <Share2 size={16} className="text-amber-400" />
                  <span>{t.podium.shareBtn}</span>
                </>
              )}
            </motion.button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handleManualExitToLobby}
              className="py-3 px-2 rounded-2xl game-btn-secondary text-zinc-100 font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>🏠</span>
              <span>{t.podium.mainMenuBtn}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => {
                cancelAutoReturn();
                sounds.stopCelebrationAudio();
                if (canPlayAgain) {
                  onPlayAgain();
                } else {
                  onBackToLobby();
                }
              }}
              className="py-3 px-2 rounded-2xl game-btn-gold text-zinc-950 font-black text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{canPlayAgain ? '👑' : '💰'}</span>
              <span>{canPlayAgain ? t.podium.newMatchBtn : t.podium.adjustBetBtn}</span>
            </motion.button>
          </div>
          <footer className="mt-1 pt-2.5 border-t border-white/10 flex flex-col gap-2">
            {autoReturnSeconds !== null && (
              <div className="flex items-center justify-center gap-2 text-[11px] font-mono font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 rounded-xl py-1.5 px-3">
                <span>⏳</span>
                <span>
                  {returnTarget === 'room' ? t.podium.autoReturnRoom : t.podium.autoReturnLobby}{' '}
                  <strong className="tabular-nums">{autoReturnSeconds}s</strong>
                </span>
              </div>
            )}
            <button
              type="button"
              data-testid="exit-to-lobby-btn"
              onClick={handleManualExitToLobby}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-600/80 hover:border-amber-400/70 text-zinc-100 hover:text-amber-200 font-mono font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors flex items-center justify-center gap-2 shadow-md"
            >
              <LogOut size={15} className="text-amber-400" />
              <span>Sair para o Lobby</span>
            </button>
            <div className="flex items-center justify-center gap-2 text-[10px] text-zinc-400 font-mono text-center">
              <span>{t.podium.footerTip}</span>
            </div>
          </footer>
        </div>
      </motion.div>
    </motion.div>
  );
};
