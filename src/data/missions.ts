export type MissionStatKey = 'races' | 'coins' | 'podiums' | 'wins';

export type MissionRewardType = 'outfit' | 'badge' | 'title' | 'crown';

export interface MissionCosmeticReward {
  id: string;
  type: MissionRewardType;
  icon: string;
  label: string;
  description: string;
  accentClass: string;
}

export interface DailyMission {
  id: string;
  icon: string;
  statKey: MissionStatKey;
  target: number;
  title: string;
  description: string;
  reward: MissionCosmeticReward;
}

export interface DailyMissionsStats {
  races: number;
  coins: number;
  podiums: number;
  wins: number;
}

export interface DailyMissionsState {
  dateKey: string;
  stats: DailyMissionsStats;
  claimedIds: string[];
  unlockedCosmetics: string[];
  equippedCosmeticId: string | null;
}

const DAILY_MISSIONS_STORAGE_KEY = 'rei_zero_daily_missions_v1';

export const DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'warm-up',
    icon: '🏁',
    statKey: 'races',
    target: 2,
    title: 'Aquecimento na Marginal',
    description: 'Completa 2 corridas oficiais de 40 segundos hoje.',
    reward: {
      id: 'outfit-marginal-gold',
      type: 'outfit',
      icon: '👕',
      label: 'Traje Marginal Ouro',
      description: 'Visual exclusivo de corrida para a tua coleção pessoal.',
      accentClass: 'text-amber-300 border-amber-400/40 bg-amber-500/10',
    },
  },
  {
    id: 'coin-hunter',
    icon: '🪙',
    statKey: 'coins',
    target: 25,
    title: 'Caçador de Moedas',
    description: 'Apanha 25 moedas douradas durante as corridas.',
    reward: {
      id: 'badge-golden-hunter',
      type: 'badge',
      icon: '✨',
      label: 'Emblema Brilho Dourado',
      description: 'Insígnia cosmética de destreza na pista.',
      accentClass: 'text-yellow-300 border-yellow-400/40 bg-yellow-500/10',
    },
  },
  {
    id: 'podium-presence',
    icon: '🏅',
    statKey: 'podiums',
    target: 2,
    title: 'Presença no Pódio',
    description: 'Termina no Top 3 da Marginal em 2 corridas.',
    reward: {
      id: 'title-podium-shadow',
      type: 'title',
      icon: '🎖️',
      label: 'Título Guardião do Pódio',
      description: 'Título de prestígio exibido no teu perfil.',
      accentClass: 'text-sky-300 border-sky-400/40 bg-sky-500/10',
    },
  },
  {
    id: 'crown-conquest',
    icon: '👑',
    statKey: 'wins',
    target: 1,
    title: 'Conquista da Coroa',
    description: 'Vence em 1º lugar e sobe ao Trono Real.',
    reward: {
      id: 'crown-royal-aura',
      type: 'crown',
      icon: '👑',
      label: 'Aura Coroa Real',
      description: 'Distintivo real exclusivo conquistado com vitória.',
      accentClass: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10',
    },
  },
];

export const ALL_MISSION_REWARDS: MissionCosmeticReward[] = DAILY_MISSIONS.map(
  (m) => m.reward
);

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createFreshDailyMissionsState(
  dateKey: string = getLocalDateKey(),
  carryOver?: Pick<DailyMissionsState, 'unlockedCosmetics' | 'equippedCosmeticId'>
): DailyMissionsState {
  const unlockedCosmetics = Array.isArray(carryOver?.unlockedCosmetics)
    ? Array.from(new Set(carryOver.unlockedCosmetics))
    : [];
  const equippedCosmeticId =
    carryOver?.equippedCosmeticId &&
    unlockedCosmetics.includes(carryOver.equippedCosmeticId)
      ? carryOver.equippedCosmeticId
      : null;

  return {
    dateKey,
    stats: {
      races: 0,
      coins: 0,
      podiums: 0,
      wins: 0,
    },
    claimedIds: [],
    unlockedCosmetics,
    equippedCosmeticId,
  };
}

export function getMissionProgress(mission: DailyMission, stats: DailyMissionsStats): number {
  return Math.max(0, stats[mission.statKey] ?? 0);
}

export function loadDailyMissionsState(): DailyMissionsState {
  const todayKey = getLocalDateKey();
  if (typeof window === 'undefined') {
    return createFreshDailyMissionsState(todayKey);
  }
  try {
    const raw = localStorage.getItem(DAILY_MISSIONS_STORAGE_KEY);
    if (!raw) return createFreshDailyMissionsState(todayKey);
    const parsed = JSON.parse(raw) as Partial<DailyMissionsState>;
    const validRewardIds = new Set(ALL_MISSION_REWARDS.map((r) => r.id));
    const unlockedCosmetics = Array.isArray(parsed?.unlockedCosmetics)
      ? Array.from(
          new Set(
            parsed.unlockedCosmetics.filter(
              (id): id is string => typeof id === 'string' && validRewardIds.has(id)
            )
          )
        )
      : [];
    const equippedCosmeticId =
      typeof parsed?.equippedCosmeticId === 'string' &&
      unlockedCosmetics.includes(parsed.equippedCosmeticId)
        ? parsed.equippedCosmeticId
        : null;

    if (!parsed || parsed.dateKey !== todayKey) {
      return createFreshDailyMissionsState(todayKey, {
        unlockedCosmetics,
        equippedCosmeticId,
      });
    }

    return {
      dateKey: todayKey,
      stats: {
        races: Math.max(0, Number(parsed.stats?.races) || 0),
        coins: Math.max(0, Number(parsed.stats?.coins) || 0),
        podiums: Math.max(0, Number(parsed.stats?.podiums) || 0),
        wins: Math.max(0, Number(parsed.stats?.wins) || 0),
      },
      claimedIds: Array.isArray(parsed.claimedIds)
        ? parsed.claimedIds.filter((id): id is string => typeof id === 'string')
        : [],
      unlockedCosmetics,
      equippedCosmeticId,
    };
  } catch {
    return createFreshDailyMissionsState(todayKey);
  }
}

export function saveDailyMissionsState(state: DailyMissionsState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DAILY_MISSIONS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
