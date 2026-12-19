import { RaceThemeKind, SupportedLanguage, WeatherKind, WeatherState } from '../types/game';
import { createSeededRng } from './engine';

const RACE_THEME_POOL: RaceThemeKind[] = ['sun', 'rain', 'snow', 'darkness'];

export const createDefaultWeatherState = (): WeatherState => ({
  kind: 'clear',
  intensity: 0,
  speedMultiplier: 1,
  shakeIntensity: 0,
  windDirection: 1,
  gustPulse: 0,
  laneGripMultiplier: 1,
});

/**
 * Seleciona de forma totalmente aleatória (e determinística pela raceSeed na sala)
 * o tema/clima da partida inteira para que todos os jogadores partilhem a mesma pista.
 */
export const pickRandomRaceTheme = (seed: number): RaceThemeKind => {
  const normalizedSeed = Math.floor(Math.abs(seed || 1337)) || 1337;
  const rng = createSeededRng(normalizedSeed ^ 0x9e3779b9);
  const idx = Math.floor(rng() * RACE_THEME_POOL.length) % RACE_THEME_POOL.length;
  return RACE_THEME_POOL[idx];
};

export const themeKindToWeatherKind = (theme: RaceThemeKind): WeatherKind => {
  if (theme === 'rain') return 'light-rain';
  if (theme === 'snow') return 'snow';
  if (theme === 'darkness') return 'darkness';
  return 'clear';
};

const smoothStep01 = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export const evaluateRaceWeather = (seed: number, elapsedSeconds: number): WeatherState => {
  const normalizedSeed = Math.floor(Math.abs(seed || 1337)) || 1337;
  const theme = pickRandomRaceTheme(normalizedSeed);
  const kind = themeKindToWeatherKind(theme);

  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    return {
      ...createDefaultWeatherState(),
      kind,
      intensity: theme === 'sun' ? 0 : 0.35,
      laneGripMultiplier: theme === 'snow' ? 0.48 : theme === 'rain' ? 0.74 : 1,
    };
  }

  const rng = createSeededRng(normalizedSeed ^ 0x5f3759df);
  const windDirection: -1 | 1 = rng() < 0.5 ? -1 : 1;
  const phaseOffset = rng() * Math.PI * 2;
  const rampIn = 0.35 + 0.65 * smoothStep01(elapsedSeconds / 1.2);

  if (theme === 'rain') {
    const rainPulse = 0.78 + 0.22 * (0.5 + 0.5 * Math.sin(elapsedSeconds * 2.6 + phaseOffset));
    const intensity = Math.min(1, rampIn * rainPulse);
    return {
      kind: 'light-rain',
      intensity,
      speedMultiplier: 1 - 0.06 * intensity,
      shakeIntensity: 0.22 * intensity,
      windDirection,
      gustPulse: intensity * rainPulse,
      laneGripMultiplier: 0.74,
    };
  }

  if (theme === 'snow') {
    const driftPulse = 0.8 + 0.2 * (0.5 + 0.5 * Math.sin(elapsedSeconds * 1.9 + phaseOffset));
    const intensity = Math.min(1, rampIn * driftPulse);
    return {
      kind: 'snow',
      intensity,
      speedMultiplier: 1 - 0.04 * intensity,
      shakeIntensity: 0.08 * intensity,
      windDirection,
      gustPulse: intensity * 0.65,
      laneGripMultiplier: 0.48,
    };
  }

  if (theme === 'darkness') {
    const intensity = Math.min(1, rampIn * 0.92);
    return {
      kind: 'darkness',
      intensity,
      speedMultiplier: 1.02,
      shakeIntensity: 0.05 * intensity,
      windDirection,
      gustPulse: 0.15 * intensity,
      laneGripMultiplier: 0.95,
    };
  }

  // Tema Sol (pista seca e dourada)
  return {
    kind: 'clear',
    intensity: 0.4 * rampIn,
    speedMultiplier: 1,
    shakeIntensity: 0,
    windDirection,
    gustPulse: 0,
    laneGripMultiplier: 1,
  };
};

export interface WeatherUiBadge {
  icon: string;
  label: string;
  effectHint: string;
}

export const getWeatherUiBadge = (kind: WeatherKind, lang: SupportedLanguage): WeatherUiBadge => {
  if (kind === 'snow') {
    if (lang === 'pt') {
      return { icon: '❄️', label: 'Neve Escorregadia', effectHint: 'Pista gelada · desliza mais' };
    }
    if (lang.startsWith('es')) {
      return { icon: '❄️', label: 'Nieve Resbaladiza', effectHint: 'Pista helada · más derrape' };
    }
    if (lang === 'fr') {
      return { icon: '❄️', label: 'Neige Glissante', effectHint: 'Piste glacée · glisse plus' };
    }
    return { icon: '❄️', label: 'Slippery Snow', effectHint: 'Icy track · wider drift' };
  }

  if (kind === 'darkness') {
    if (lang === 'pt') {
      return { icon: '🌑', label: 'Escuridão', effectHint: 'Noite fechada · foco à frente' };
    }
    if (lang.startsWith('es')) {
      return { icon: '🌑', label: 'Oscuridad', effectHint: 'Noche cerrada · foco delante' };
    }
    if (lang === 'fr') {
      return { icon: '🌑', label: 'Obscurité', effectHint: 'Nuit noire · faisceau avant' };
    }
    return { icon: '🌑', label: 'Darkness', effectHint: 'Night storm · spotlight ahead' };
  }

  if (kind === 'light-rain') {
    if (lang === 'pt') {
      return { icon: '🌧️', label: 'Chuva', effectHint: 'Asfalto molhado · menos tração' };
    }
    if (lang.startsWith('es')) {
      return { icon: '🌧️', label: 'Lluvia', effectHint: 'Asfalto mojado · menos agarre' };
    }
    if (lang === 'fr') {
      return { icon: '🌧️', label: 'Pluie', effectHint: 'Asphalte mouillé · moins grip' };
    }
    return { icon: '🌧️', label: 'Rain', effectHint: 'Wet track · slick grip' };
  }

  if (kind === 'wind-gust') {
    if (lang === 'pt') {
      return { icon: '💨', label: 'Rajada Atlântica', effectHint: 'Vento & Vibração' };
    }
    if (lang.startsWith('es')) {
      return { icon: '💨', label: 'Ráfaga Costera', effectHint: 'Viento y Vibración' };
    }
    if (lang === 'fr') {
      return { icon: '💨', label: 'Rafale Côtière', effectHint: 'Vent & Secousse' };
    }
    return { icon: '💨', label: 'Wind Gust', effectHint: 'Speed & Shake' };
  }

  if (lang === 'pt') {
    return { icon: '☀️', label: 'Sol', effectHint: 'Pista seca · aderência máxima' };
  }
  if (lang.startsWith('es')) {
    return { icon: '☀️', label: 'Sol', effectHint: 'Pista seca · máximo agarre' };
  }
  if (lang === 'fr') {
    return { icon: '☀️', label: 'Soleil', effectHint: 'Piste sèche · grip maximal' };
  }
  return { icon: '☀️', label: 'Sunny', effectHint: 'Dry track · crisp grip' };
};
