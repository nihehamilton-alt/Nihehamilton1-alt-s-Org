import type { RaceThemeKind } from '../types/game';

export type MasteryMedalId =
  | 'sprinter'
  | 'acrobat'
  | 'crown'
  | 'clean'
  | 'weatherMaster';

export interface PersonalRecordsData {
  bestDistance: number;
  bestCombo: number;
  totalWins: number;
  totalRaces: number;
  cleanRaces: number;
  maxDistancePerTheme: Partial<Record<RaceThemeKind, number>>;
  unlockedMedals: MasteryMedalId[];
}

export interface PersonalRecordsUpdate {
  records: PersonalRecordsData;
  newBestDistance: boolean;
  newBestCombo: boolean;
  newlyUnlockedMedals: MasteryMedalId[];
  raceTheme: RaceThemeKind;
}

const STORAGE_KEY = 'rei_run_personal_records_v1';
const ALL_THEMES: RaceThemeKind[] = ['sun', 'rain', 'snow', 'darkness'];

export const createEmptyPersonalRecords = (): PersonalRecordsData => ({
  bestDistance: 0,
  bestCombo: 0,
  totalWins: 0,
  totalRaces: 0,
  cleanRaces: 0,
  maxDistancePerTheme: {},
  unlockedMedals: [],
});

export function loadPersonalRecords(): PersonalRecordsData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyPersonalRecords();
    const parsed = JSON.parse(raw) as Partial<PersonalRecordsData>;
    return {
      bestDistance:
        typeof parsed.bestDistance === 'number' && Number.isFinite(parsed.bestDistance)
          ? Math.max(0, parsed.bestDistance)
          : 0,
      bestCombo:
        typeof parsed.bestCombo === 'number' && Number.isFinite(parsed.bestCombo)
          ? Math.max(0, Math.round(parsed.bestCombo))
          : 0,
      totalWins:
        typeof parsed.totalWins === 'number' && Number.isFinite(parsed.totalWins)
          ? Math.max(0, Math.round(parsed.totalWins))
          : 0,
      totalRaces:
        typeof parsed.totalRaces === 'number' && Number.isFinite(parsed.totalRaces)
          ? Math.max(0, Math.round(parsed.totalRaces))
          : 0,
      cleanRaces:
        typeof parsed.cleanRaces === 'number' && Number.isFinite(parsed.cleanRaces)
          ? Math.max(0, Math.round(parsed.cleanRaces))
          : 0,
      maxDistancePerTheme:
        parsed.maxDistancePerTheme && typeof parsed.maxDistancePerTheme === 'object'
          ? { ...parsed.maxDistancePerTheme }
          : {},
      unlockedMedals: Array.isArray(parsed.unlockedMedals)
        ? parsed.unlockedMedals.filter((m): m is MasteryMedalId =>
            ['sprinter', 'acrobat', 'crown', 'clean', 'weatherMaster'].includes(String(m))
          )
        : [],
    };
  } catch {
    return createEmptyPersonalRecords();
  }
}

export function savePersonalRecords(data: PersonalRecordsData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function recordRaceResult(input: {
  distance: number;
  maxCombo: number;
  rank: number;
  hits: number;
  theme: RaceThemeKind;
}): PersonalRecordsUpdate {
  const prev = loadPersonalRecords();
  const safeDist = Number.isFinite(input.distance) ? Math.max(0, Number(input.distance.toFixed(1))) : 0;
  const safeCombo = Number.isFinite(input.maxCombo) ? Math.max(0, Math.round(input.maxCombo)) : 0;
  const theme = ALL_THEMES.includes(input.theme) ? input.theme : 'sun';

  const newBestDistance = safeDist > prev.bestDistance && safeDist > 0;
  const newBestCombo = safeCombo > prev.bestCombo && safeCombo >= 2;

  const nextMaxPerTheme: Partial<Record<RaceThemeKind, number>> = {
    ...prev.maxDistancePerTheme,
  };
  const prevThemeBest = nextMaxPerTheme[theme] ?? 0;
  if (safeDist > prevThemeBest || nextMaxPerTheme[theme] === undefined) {
    nextMaxPerTheme[theme] = Math.max(prevThemeBest, safeDist);
  }

  const next: PersonalRecordsData = {
    bestDistance: Math.max(prev.bestDistance, safeDist),
    bestCombo: Math.max(prev.bestCombo, safeCombo),
    totalWins: prev.totalWins + (input.rank === 1 ? 1 : 0),
    totalRaces: prev.totalRaces + 1,
    cleanRaces: prev.cleanRaces + (input.hits === 0 && safeDist > 0 ? 1 : 0),
    maxDistancePerTheme: nextMaxPerTheme,
    unlockedMedals: [...prev.unlockedMedals],
  };

  const medalSet = new Set<MasteryMedalId>(next.unlockedMedals);
  const newlyUnlockedMedals: MasteryMedalId[] = [];
  const tryUnlock = (id: MasteryMedalId, condition: boolean) => {
    if (condition && !medalSet.has(id)) {
      medalSet.add(id);
      newlyUnlockedMedals.push(id);
    }
  };

  tryUnlock('sprinter', next.bestDistance >= 500);
  tryUnlock('acrobat', next.bestCombo >= 5);
  tryUnlock('crown', next.totalWins >= 3);
  tryUnlock('clean', next.cleanRaces >= 1);
  tryUnlock(
    'weatherMaster',
    ALL_THEMES.every((t) => next.maxDistancePerTheme[t] !== undefined)
  );

  next.unlockedMedals = Array.from(medalSet);
  savePersonalRecords(next);

  return {
    records: next,
    newBestDistance,
    newBestCombo,
    newlyUnlockedMedals,
    raceTheme: theme,
  };
}
