// Meta Pixel event helper
declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

export const fbqTrack = (event: string, params?: Record<string, any>) => {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    try {
      params ? window.fbq("track", event, params) : window.fbq("track", event);
    } catch (e) {
      // no-op
    }
  }
};
