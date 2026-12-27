export const ANIMATION_SEQUENCE_STORAGE_KEY = "scene:monitor-animation-sequence:v1";

export const MONITOR_EXIT_STAGGER_MS = 40;
export const MONITOR_EXIT_DURATION_MS = 220;
export const MONITOR_EXIT_TOTAL_MS =
  MONITOR_EXIT_STAGGER_MS * 2 + MONITOR_EXIT_DURATION_MS;

const LOCAL_WALLPAPER_PREFIX = "/homewallpapers/";

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export function readSessionStorage(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSessionStorage(key: string, value: string): boolean {
  try {
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readAnimationSequence(): number {
  const rawValue = readSessionStorage(ANIMATION_SEQUENCE_STORAGE_KEY);
  const parsed = rawValue ? Number.parseInt(rawValue, 10) : 0;
  return Number.isFinite(parsed) ? parsed : 0;
}

export function advanceAnimationSequence(): number {
  const rawValue = readSessionStorage(ANIMATION_SEQUENCE_STORAGE_KEY);
  const parsed = rawValue ? Number.parseInt(rawValue, 10) : -1;
  const nextValue = Number.isFinite(parsed) ? parsed + 1 : 0;
  writeSessionStorage(ANIMATION_SEQUENCE_STORAGE_KEY, String(nextValue));
  return nextValue;
}

export function shouldIgnoreGlobalKeyEvent(event: KeyboardEvent): boolean {
  return event.metaKey || event.ctrlKey || event.altKey || event.repeat;
}

export function normalizeLocalWallpaperPath(rawPath: string): string | null {
  const trimmed = rawPath.trim();
  if (
    !trimmed.startsWith(LOCAL_WALLPAPER_PREFIX) ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    hasControlChar(trimmed)
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, "https://local.invalid");
  } catch {
    return null;
  }

  if (
    parsed.origin !== "https://local.invalid" ||
    parsed.search !== "" ||
    parsed.hash !== "" ||
    !parsed.pathname.startsWith(LOCAL_WALLPAPER_PREFIX) ||
    parsed.pathname.length <= LOCAL_WALLPAPER_PREFIX.length
  ) {
    return null;
  }

  const relativeSegments = parsed.pathname
    .slice(LOCAL_WALLPAPER_PREFIX.length)
    .split("/");

  for (const segment of relativeSegments) {
    if (!segment) {
      return null;
    }
    try {
      const decoded = decodeURIComponent(segment);
      if (
        decoded === "." ||
        decoded === ".." ||
        decoded.includes("/") ||
        decoded.includes("\\")
      ) {
        return null;
      }
    } catch {
      return null;
    }
  }

  return parsed.pathname;
}

export function toSafeCssUrl(url: string): string {
  const escaped = url
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/'/g, "\\'")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\r\n\f]/g, "");
  return `url("${escaped}")`;
}

type MonitorPanel = {
  mainText: string;
  secondaryText: string | null;
  backgroundURL: string | null;
};

export type MonitorScene = [MonitorPanel, MonitorPanel, MonitorPanel];

export const monitorScene: MonitorScene = [
  {
    mainText: "AI arrived",
    secondaryText: null,
    backgroundURL: "https://cdn.sanity.io/images/4zrzovbb/website/a745ecb3c1b4db6c6dbbf16fb810d55e460f207f-2400x1260.jpg",
  },
  {
    mainText: "QWEN",
    secondaryText: null,
    backgroundURL: "https://www.searchyour.ai/archivos/qwen-ai-logo.jpg",
  },
  {
    mainText: "Money",
    secondaryText: null,
    backgroundURL: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExODMxbXMwdHI1MGUycnBzaDA1NGJpYnl5cGFtYXE3aXBhanBhbm4yZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/IJHXYdod09wguQJ9j4/giphy.gif",
  },
];
