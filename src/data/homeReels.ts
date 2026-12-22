// Shared reels data – consumed by the public ReelsSection and the admin manager.
// Each reel is a YouTube Shorts video ID (the part after /shorts/ or v=).

const STORAGE_KEY = "home_reels_v1";

export const defaultReels: string[] = [
  "XgTJ5GTLA7Q",
  "U1Y6Fq5kCQw",
  "NwcvXUth9aE",
  "FCtQFZdAw4Q",
  "WntXNbloVyQ",
];

export function loadReels(): string[] {
  if (typeof window === "undefined") return defaultReels;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultReels;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((v) => typeof v === "string")) {
      return parsed.length ? parsed : defaultReels;
    }
    return defaultReels;
  } catch {
    return defaultReels;
  }
}

export function saveReels(ids: string[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent("home-reels-updated"));
}

/** Extract the video id from a full YouTube URL or return the input if it already looks like an id. */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Already an id (11 chars, alphanumeric + _ -)
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m) return m[1];
  }
  return null;
}

export function thumbnailFor(id: string): string {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}