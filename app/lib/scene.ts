export type SceneKey =
  | 'default'
  | 'clear-day'
  | 'clear-night'
  | 'clouds-day'
  | 'clouds-night'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'mist';

export interface Scene {
  key: SceneKey;
  /** Tailwind gradient classes for the fixed background. */
  gradient: string;
  /** Decorative effect rendered over the gradient. */
  effect: 'none' | 'rain' | 'snow' | 'stars' | 'sun';
  /** True when the gradient is dark enough to need light text. */
  dark: boolean;
}

const SCENES: Record<SceneKey, Scene> = {
  default: {
    key: 'default',
    gradient: 'from-sky-300 via-blue-300 to-indigo-300 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950',
    effect: 'none',
    dark: false,
  },
  'clear-day': {
    key: 'clear-day',
    gradient: 'from-sky-400 via-sky-300 to-amber-200 dark:from-sky-800 dark:via-sky-700 dark:to-amber-700/70',
    effect: 'sun',
    dark: false,
  },
  'clear-night': {
    key: 'clear-night',
    gradient: 'from-slate-950 via-indigo-950 to-blue-900',
    effect: 'stars',
    dark: true,
  },
  'clouds-day': {
    key: 'clouds-day',
    gradient: 'from-slate-400 via-slate-300 to-sky-200 dark:from-slate-700 dark:via-slate-600 dark:to-slate-500',
    effect: 'none',
    dark: false,
  },
  'clouds-night': {
    key: 'clouds-night',
    gradient: 'from-slate-900 via-slate-800 to-slate-700',
    effect: 'none',
    dark: true,
  },
  rain: {
    key: 'rain',
    gradient: 'from-slate-600 via-slate-500 to-blue-400 dark:from-slate-900 dark:via-slate-800 dark:to-blue-900',
    effect: 'rain',
    dark: true,
  },
  storm: {
    key: 'storm',
    gradient: 'from-slate-900 via-purple-950 to-slate-700',
    effect: 'rain',
    dark: true,
  },
  snow: {
    key: 'snow',
    gradient: 'from-slate-300 via-blue-100 to-white dark:from-slate-700 dark:via-slate-600 dark:to-blue-200/40',
    effect: 'snow',
    dark: false,
  },
  mist: {
    key: 'mist',
    gradient: 'from-zinc-400 via-zinc-300 to-stone-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-stone-600',
    effect: 'none',
    dark: false,
  },
};

/** Picks a scene from the OpenWeather condition group and day or night. */
export function getScene(main: string | undefined, isDay: boolean): Scene {
  switch ((main ?? '').toLowerCase()) {
    case 'clear':
      return SCENES[isDay ? 'clear-day' : 'clear-night'];
    case 'clouds':
      return SCENES[isDay ? 'clouds-day' : 'clouds-night'];
    case 'rain':
    case 'drizzle':
      return SCENES.rain;
    case 'thunderstorm':
      return SCENES.storm;
    case 'snow':
      return SCENES.snow;
    case 'mist':
    case 'fog':
    case 'haze':
    case 'smoke':
    case 'dust':
    case 'sand':
    case 'ash':
    case 'squall':
    case 'tornado':
      return SCENES.mist;
    default:
      return SCENES.default;
  }
}

export function isDaytime(now: number, sunrise: number, sunset: number): boolean {
  return now >= sunrise && now < sunset;
}
