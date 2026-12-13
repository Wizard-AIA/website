// Which install tab to open first, from what the browser reports about itself.
// Plain JavaScript so the tests can import it with nothing built.

/**
 * @param {string} hint platform and user-agent strings, joined
 * @returns {"mac" | "windows" | "linux" | null} null for phones and tablets, or when it cannot tell
 */
export function osFromHint(hint) {
  const h = String(hint ?? "").toLowerCase();
  if (/android|iphone|ipad|ipod/.test(h)) return null;
  if (/windows|win32|win64|wow64/.test(h)) return "windows";
  if (h.includes("mac")) return "mac";
  if (h.includes("linux") || h.includes("x11") || h.includes("cros")) return "linux";
  return null;
}
